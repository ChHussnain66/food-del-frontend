import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { useSocketEvent } from '../../AuthContext';
import { ACTIVE, StatusBadge } from '../../components/StatusSteps';
import { money } from '../../config';

// Buttons the restaurant sees for each status: [label, next status, style]
const ACTIONS = {
  Placed: [['Accept', 'Accepted', ''], ['Reject', 'Cancelled', 'red']],
  Accepted: [['Start preparing', 'Preparing', ''], ['Cancel', 'Cancelled', 'red']],
  Preparing: [['Mark ready for pickup', 'Ready', '']],
};

function riderText(o) {
  if (!ACTIVE.includes(o.status) || o.status === 'Placed') return null;
  if (!o.rider) return '🔎 Finding nearest rider...';
  if (!o.riderAccepted) return `🛵 Offered to ${o.rider.name}`;
  return `🛵 Rider: ${o.rider.name} (${o.rider.phone})`;
}

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/orders/mine').then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);
  useSocketEvent('order:updated', load); // new orders and changes appear instantly

  const update = async (order, status) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this order?')) return;
    setError('');
    try {
      await api.patch(`/orders/${order._id}/status`, { status });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const active = orders.filter((o) => ACTIVE.includes(o.status));
  const past = orders.filter((o) => !ACTIVE.includes(o.status));

  return (
    <div>
      {error && <p className="error">{error}</p>}
      <h3>Active orders ({active.length})</h3>
      {active.length === 0 && <p className="muted">No active orders. New orders appear here automatically.</p>}
      {active.map((o) => (
        <div key={o._id} className="card">
          <div className="line">
            <b>#{o._id.slice(-5)} · {o.customer?.name}</b>
            <StatusBadge status={o.status} />
          </div>
          {o.items.map((i, idx) => <div key={idx}>{i.quantity} × {i.name}</div>)}
          <div className="muted">Total {money(o.total)} · {new Date(o.createdAt).toLocaleTimeString()}</div>
          {riderText(o) && <div className="info">{riderText(o)}</div>}
          <div className="row">
            {(ACTIONS[o.status] || []).map(([label, next, style]) => (
              <button key={next} className={`btn small ${style}`} onClick={() => update(o, next)}>{label}</button>
            ))}
          </div>
        </div>
      ))}

      <h3>Past orders</h3>
      {past.map((o) => (
        <div key={o._id} className="card order-row">
          <span>#{o._id.slice(-5)} · {o.customer?.name} · {money(o.total)}</span>
          <StatusBadge status={o.status} />
        </div>
      ))}
    </div>
  );
}
