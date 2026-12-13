import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { useOrderRoom, useSocketEvent } from '../../AuthContext';
import MapView from '../../components/MapView';
import StatusSteps, { ACTIVE } from '../../components/StatusSteps';
import Chat from '../../components/Chat';
import { distanceKm, money } from '../../config';

const AVG_SPEED_KMH = 25; // used for a rough arrival estimate

// Live tracking page: status, map with moving rider, chat
export default function TrackOrder() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [riderPos, setRiderPos] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api.get(`/orders/${id}`)
      .then((r) => {
        setOrder(r.data);
        setRiderPos(r.data.riderLocation); // null when not active
      })
      .catch((e) => setError(errMsg(e)));

  useEffect(() => { load(); }, [id]);
  useOrderRoom(id);

  useSocketEvent('order:updated', (d) => d.orderId === id && load());
  useSocketEvent('rider:location', (d) => d.orderId === id && setRiderPos({ lat: d.lat, lng: d.lng }));

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p>Loading...</p>;

  const active = ACTIVE.includes(order.status);
  const riderOnOrder = order.rider && order.riderAccepted;
  const home = { lat: order.deliveryLat, lng: order.deliveryLng };
  const shop = { lat: order.restaurant.lat, lng: order.restaurant.lng };
  const pickedUp = ['PickedUp', 'OnTheWay'].includes(order.status);

  // Rough ETA: rider -> (restaurant ->) customer
  let etaText = null;
  if (active && riderOnOrder && riderPos) {
    const km = pickedUp ? distanceKm(riderPos, home) : distanceKm(riderPos, shop) + distanceKm(shop, home);
    etaText = `${km.toFixed(1)} km away · about ${Math.max(1, Math.round((km / AVG_SPEED_KMH) * 60))} min`;
  }

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.patch(`/orders/${id}/status`, { status: 'Cancelled' });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  // Marker order also decides the dashed route line
  const rider = active && riderOnOrder && riderPos && { key: 'rider', ...riderPos, color: '#16a34a', label: `🛵 ${order.rider.name}` };
  const markers = pickedUp
    ? [rider, { key: 'home', ...home, color: '#2563eb', label: 'You' }]
    : [rider, { key: 'shop', ...shop, color: '#f97316', label: order.restaurant.name }, { key: 'home', ...home, color: '#2563eb', label: 'You' }];

  return (
    <div>
      <h2>Order from {order.restaurant.name}</h2>
      <StatusSteps status={order.status} />

      <div className="two-col">
        <div>
          <div className="card">
            <MapView markers={markers.filter(Boolean)} follow={rider || null} height={380} />
            <p className="info">
              {!active && order.status === 'Delivered' && '✅ Delivered. Enjoy your meal!'}
              {active && !order.rider && order.status !== 'Placed' && '🔎 Looking for the nearest free rider...'}
              {active && order.status === 'Placed' && '⏳ Waiting for the restaurant to accept...'}
              {active && order.rider && !order.riderAccepted && '🛵 A rider has been offered your order...'}
              {active && riderOnOrder && (etaText || `🛵 ${order.rider.name} is assigned. Waiting for location...`)}
            </p>
          </div>
          {riderOnOrder && <Chat orderId={id} enabled={active} />}
        </div>

        <div className="card">
          <h3>Details</h3>
          {order.items.map((i, idx) => (
            <div key={idx} className="line"><span>{i.quantity} × {i.name}</span><span>{money(i.price * i.quantity)}</span></div>
          ))}
          <div className="line"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
          <div className="line"><span>Delivery ({order.distanceKm} km)</span><span>{money(order.deliveryFee)}</span></div>
          <div className="line total"><span>Total</span><span>{money(order.total)}</span></div>
          <p className="muted">Deliver to: {order.deliveryAddress || 'pinned location'}</p>
          {riderOnOrder && <p>Rider: <b>{order.rider.name}</b> · {order.rider.phone}</p>}

          <h4>History</h4>
          {order.history.map((h, idx) => (
            <div key={idx} className="line small"><span>{h.status}</span><span>{new Date(h.at).toLocaleTimeString()}</span></div>
          ))}

          {['Placed', 'Accepted'].includes(order.status) && (
            <button className="btn red full" onClick={cancel}>Cancel order</button>
          )}
        </div>
      </div>
    </div>
  );
}
