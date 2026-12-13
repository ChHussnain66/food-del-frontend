import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';

// List of restaurants that are open right now
export default function Restaurants() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/restaurants').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!list) return <p>Loading...</p>;

  return (
    <div>
      <h2>Open restaurants</h2>
      {list.length === 0 && <p className="muted">No restaurants are open right now.</p>}
      <div className="grid">
        {list.map((r) => (
          <Link key={r._id} to={`/restaurants/${r._id}`} className="card restaurant-card">
            <h3>{r.name}</h3>
            <p>{r.description}</p>
            <p className="muted">📍 {r.address}</p>
            <p className="muted">🕒 {r.openTime === r.closeTime ? 'Open 24 hours' : `${r.openTime} - ${r.closeTime}`}</p>
            <span className="badge green">Open now</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
