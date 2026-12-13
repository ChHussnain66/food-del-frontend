import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useSocketEvent } from '../../AuthContext';
import { StatusBadge } from '../../components/StatusSteps';
import { money } from '../../config';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const load = () => api.get('/orders/mine').then((r) => setOrders(r.data));

  useEffect(() => { load(); }, []);
  useSocketEvent('order:updated', load); // refresh when any of my orders changes

  if (!orders) return <p>Loading...</p>;
  return (
    <div>
      <h2>My orders</h2>
      {orders.length === 0 && <p className="muted">No orders yet. <Link to="/restaurants">Order something!</Link></p>}
      {orders.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="card order-row">
          <div>
            <b>{o.restaurant?.name}</b>
            <div className="muted">{new Date(o.createdAt).toLocaleString()} · {o.items.length} item(s)</div>
          </div>
          <div className="right">
            <StatusBadge status={o.status} />
            <div>{money(o.total)}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
