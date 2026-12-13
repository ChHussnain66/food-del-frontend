import { useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../../api';
import { useAuth, useOrderRoom, useSocketEvent } from '../../AuthContext';
import MapView from '../../components/MapView';
import Chat from '../../components/Chat';
import { ACTIVE, StatusBadge, STATUS_LABEL } from '../../components/StatusSteps';
import { distanceKm, money } from '../../config';

// Buttons the rider sees: status -> [label, next status]
const RIDER_ACTIONS = {
  Ready: ['I picked up the food', 'PickedUp'],
  PickedUp: ['Start delivery (on the way)', 'OnTheWay'],
  OnTheWay: ['Mark as delivered', 'Delivered'],
};

const SIM_STEP_KM = 0.15; // how far the simulated rider moves every 2 seconds

export default function RiderDashboard() {
  const { socket } = useAuth();
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState([]);
  const [pos, setPos] = useState(null);
  const [mode, setMode] = useState('manual'); // manual | gps | simulate
  const [error, setError] = useState('');

  // Refs let timers always see the latest values
  const posRef = useRef(null);
  const socketRef = useRef(null);
  const targetRef = useRef(null);
  const shouldShareRef = useRef(false);
  socketRef.current = socket;

  // Save + broadcast my position
  const sendLocation = (p) => {
    posRef.current = p;
    setPos(p);
    socketRef.current?.emit('rider:location', p);
  };

  const load = async () => {
    try {
      const [meRes, ordersRes] = await Promise.all([api.get('/auth/me'), api.get('/orders/mine')]);
      setMe(meRes.data);
      setOrders(ordersRes.data);
      if (!posRef.current && meRes.data.lat != null) {
        posRef.current = { lat: meRes.data.lat, lng: meRes.data.lng };
        setPos(posRef.current);
      }
    } catch (e) {
      setError(errMsg(e));
    }
  };

  useEffect(() => { load(); }, []);
  useSocketEvent('order:updated', load);

  const current = orders.find((o) => ACTIVE.includes(o.status)); // offered or accepted
  const accepted = current?.riderAccepted;
  useOrderRoom(accepted ? current._id : null); // needed for chat

  const shop = current && { lat: current.restaurant.lat, lng: current.restaurant.lng };
  const home = current && { lat: current.deliveryLat, lng: current.deliveryLng };
  const pickedUp = current && ['PickedUp', 'OnTheWay'].includes(current.status);
  targetRef.current = accepted ? (pickedUp ? home : shop) : null;
  shouldShareRef.current = !!(me?.isAvailable || current);

  // Send my position when the socket connects, then every 10 s as a heartbeat
  // (the server only offers orders to riders with a recent location)
  useEffect(() => {
    if (!socket) return;
    if (posRef.current && shouldShareRef.current) socket.emit('rider:location', posRef.current);
    const t = setInterval(() => {
      if (posRef.current && shouldShareRef.current) socket.emit('rider:location', posRef.current);
    }, 10000);
    return () => clearInterval(t);
  }, [socket]);

  // Real GPS from the browser / phone
  useEffect(() => {
    if (mode !== 'gps') return;
    if (!navigator.geolocation) {
      setError('This browser has no GPS support');
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (p) => sendLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) => setError(`GPS: ${err.message}`),
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [mode]);

  // Demo mode: drive towards the restaurant, then towards the customer
  useEffect(() => {
    if (mode !== 'simulate') return;
    const t = setInterval(() => {
      const p = posRef.current;
      const target = targetRef.current;
      if (!p || !target) return;
      const d = distanceKm(p, target);
      if (d < 0.02) return; // arrived
      const f = Math.min(1, SIM_STEP_KM / d);
      sendLocation({ lat: p.lat + (target.lat - p.lat) * f, lng: p.lng + (target.lng - p.lng) * f });
    }, 2000);
    return () => clearInterval(t);
  }, [mode]);

  const toggleAvailable = async () => {
    setError('');
    if (!me.isAvailable && !posRef.current) return setError('Click the map to set your location first');
    try {
      if (!me.isAvailable) socketRef.current?.emit('rider:location', posRef.current);
      const { data } = await api.patch('/riders/availability', { isAvailable: !me.isAvailable });
      setMe(data);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const act = async (fn) => {
    setError('');
    try {
      await fn();
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (!me) return <p>Loading...</p>;

  const past = orders.filter((o) => !ACTIVE.includes(o.status));
  const markers = [
    pos && { key: 'me', ...pos, color: '#16a34a', label: '🛵 Me' },
    current && !pickedUp && { key: 'shop', ...shop, color: '#f97316', label: current.restaurant.name },
    current && { key: 'home', ...home, color: '#2563eb', label: current.customer?.name || 'Customer' },
  ].filter(Boolean);

  return (
    <div>
      <h2>Rider dashboard</h2>
      {error && <p className="error">{error}</p>}

      <div className="two-col">
        <div className="card">
          <div className="line">
            <span>
              Status:{' '}
              {current ? <span className="badge orange">Busy</span>
                : me.isAvailable ? <span className="badge green">Available</span>
                : <span className="badge red">Offline</span>}
            </span>
            {!current && (
              <button className="btn small" onClick={toggleAvailable}>
                {me.isAvailable ? 'Go offline' : 'Go online'}
              </button>
            )}
          </div>

          <div className="row">
            <span className="muted">Location:</span>
            {[['manual', 'Click map'], ['gps', 'Use my GPS'], ['simulate', 'Simulate driving']].map(([m, label]) => (
              <button key={m} className={`btn small ${mode === m ? '' : 'light'}`} onClick={() => setMode(m)}>{label}</button>
            ))}
          </div>
          <p className="muted">
            {mode === 'manual' && 'Click anywhere on the map to set your position.'}
            {mode === 'gps' && 'Using your device GPS (allow location access in the browser).'}
            {mode === 'simulate' && 'For demos: the rider moves automatically towards the restaurant, then the customer.'}
          </p>
          <MapView height={360} markers={markers} follow={pos} onClick={(p) => sendLocation(p)} />
        </div>

        <div>
          <div className="card">
            <h3>Current order</h3>
            {!current && <p className="muted">{me.isAvailable ? 'Waiting for an order nearby...' : 'Go online to receive orders.'}</p>}

            {current && (
              <>
                <div className="line"><b>{current.restaurant.name}</b><StatusBadge status={current.status} /></div>
                <p className="muted">Pickup: {current.restaurant.address}</p>
                <p className="muted">Drop: {current.deliveryAddress || 'pinned location'} · {current.customer?.name} ({current.customer?.phone})</p>
                {current.items.map((i, idx) => <div key={idx}>{i.quantity} × {i.name}</div>)}
                <p>Distance {current.distanceKm} km · Delivery fee {money(current.deliveryFee)}</p>

                {!accepted && (
                  <>
                    <p className="info">🔔 New order offer! Please respond within 60 seconds.</p>
                    <div className="row">
                      <button className="btn" onClick={() => act(() => api.post(`/orders/${current._id}/accept`))}>Accept</button>
                      <button className="btn red" onClick={() => act(() => api.post(`/orders/${current._id}/decline`))}>Decline</button>
                    </div>
                  </>
                )}

                {accepted && RIDER_ACTIONS[current.status] && (
                  <button className="btn full"
                    onClick={() => act(() => api.patch(`/orders/${current._id}/status`, { status: RIDER_ACTIONS[current.status][1] }))}>
                    {RIDER_ACTIONS[current.status][0]}
                  </button>
                )}
                {accepted && ['Accepted', 'Preparing'].includes(current.status) && (
                  <p className="info">Head to the restaurant. Food is {STATUS_LABEL[current.status].toLowerCase()}.</p>
                )}
              </>
            )}
          </div>

          {accepted && <Chat orderId={current._id} enabled />}

          <div className="card">
            <h3>Past deliveries</h3>
            {past.length === 0 && <p className="muted">None yet.</p>}
            {past.map((o) => (
              <div key={o._id} className="line small">
                <span>{o.restaurant?.name} → {o.customer?.name}</span>
                <StatusBadge status={o.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
