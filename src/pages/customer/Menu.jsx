import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import AddressSearch, { reverseGeocode } from '../../components/AddressSearch';
import { money } from '../../config';

// Restaurant menu + cart + delivery location + fee preview + place order
export default function Menu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [cart, setCart] = useState({}); // { menuItemId: quantity }
  const [location, setLocation] = useState(null); // { lat, lng }
  const [address, setAddress] = useState('');
  const [focus, setFocus] = useState(null); // map zooms here after an address search
  const [quote, setQuote] = useState(null); // { distanceKm, deliveryFee }
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    api.get(`/restaurants/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  // Ask the server for the delivery fee whenever the location changes
  useEffect(() => {
    if (!location) return;
    api.post('/orders/quote', { restaurantId: id, ...location })
      .then((r) => setQuote(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [id, location]);

  if (error && !data) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { restaurant, menu } = data;
  const change = (itemId, delta) =>
    setCart((c) => {
      const qty = (c[itemId] || 0) + delta;
      const next = { ...c };
      if (qty <= 0) delete next[itemId];
      else next[itemId] = qty;
      return next;
    });

  const cartItems = menu.filter((m) => cart[m._id]);
  const subtotal = cartItems.reduce((sum, m) => sum + m.price * cart[m._id], 0);
  const categories = [...new Set(menu.map((m) => m.category))];

  // Address picked from search or "use my location"
  const onAddressFound = ({ lat, lng, label }) => {
    setLocation({ lat, lng });
    setFocus({ lat, lng });
    setAddress(label);
  };

  // Map clicked: set the pin and fill in the address text automatically
  const onMapClick = async (point) => {
    setLocation(point);
    const label = await reverseGeocode(point);
    if (label) setAddress(label);
  };

  const placeOrder = async () => {
    setError('');
    if (!cartItems.length) return setError('Your cart is empty');
    if (!location) return setError('Search your address or click the map to choose your delivery location');
    setPlacing(true);
    try {
      const { data: order } = await api.post('/orders', {
        restaurantId: id,
        items: cartItems.map((m) => ({ menuItemId: m._id, quantity: cart[m._id] })),
        deliveryAddress: address,
        ...location,
      });
      navigate(`/orders/${order._id}`);
    } catch (e) {
      setError(errMsg(e));
      setPlacing(false);
    }
  };

  return (
    <div className="two-col">
      <div>
        <h2>{restaurant.name}</h2>
        <p className="muted">{restaurant.description} · 📍 {restaurant.address}</p>
        {menu.length === 0 && <p className="muted">No items on the menu yet.</p>}
        {categories.map((cat) => (
          <div key={cat}>
            <h3>{cat}</h3>
            {menu.filter((m) => m.category === cat).map((m) => (
              <div key={m._id} className="card menu-item">
                <div>
                  <b>{m.name}</b>
                  <div className="muted">{m.description}</div>
                  <div>{money(m.price)}</div>
                </div>
                <div className="qty">
                  {cart[m._id] && <button className="btn small light" onClick={() => change(m._id, -1)}>−</button>}
                  {cart[m._id] && <span>{cart[m._id]}</span>}
                  <button className="btn small" onClick={() => change(m._id, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="card sticky">
        <h3>Your order</h3>
        {cartItems.length === 0 && <p className="muted">Add items with the + button.</p>}
        {cartItems.map((m) => (
          <div key={m._id} className="line"><span>{cart[m._id]} × {m.name}</span><span>{money(m.price * cart[m._id])}</span></div>
        ))}

        <h4>Delivery location</h4>
        <AddressSearch onSelect={onAddressFound} />
        <p className="muted">Search above, use your location, or click the map. You can drag around and click to adjust the pin.</p>
        <MapView
          height={240}
          center={[restaurant.lat, restaurant.lng]}
          focus={focus}
          onClick={onMapClick}
          markers={[
            { key: 'r', lat: restaurant.lat, lng: restaurant.lng, color: '#f97316', label: restaurant.name },
            location && { key: 'me', ...location, color: '#2563eb', label: 'Deliver here' },
          ]}
        />
        <input placeholder="Address / house no., street, notes for rider" value={address} onChange={(e) => setAddress(e.target.value)} />

        <div className="line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="line">
          <span>Delivery fee {quote && <small className="muted">({quote.distanceKm} km)</small>}</span>
          <span>{quote ? money(quote.deliveryFee) : '—'}</span>
        </div>
        <div className="line total"><span>Total</span><span>{money(subtotal + (quote?.deliveryFee || 0))}</span></div>

        {error && <p className="error">{error}</p>}
        <button className="btn full" onClick={placeOrder} disabled={placing}>
          {placing ? 'Placing...' : 'Place order'}
        </button>
      </div>
    </div>
  );
}
