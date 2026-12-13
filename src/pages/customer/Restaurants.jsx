import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';

// List of restaurants that are open right now
export default function Restaurants() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get('/restaurants').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!list) return <p>Loading...</p>;

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredList = list.filter((restaurant) =>
    [restaurant.name, restaurant.description, restaurant.address]
      .some((value) => (value || '').toLocaleLowerCase().includes(normalizedQuery))
  );

  return (
    <div>
      <div className="restaurant-heading">
        <div>
          <h2>Open restaurants</h2>
          <p className="muted">Find something delicious near you.</p>
        </div>
        {list.length > 0 && (
          <label className="restaurant-search">
            <span className="visually-hidden">Search restaurants</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search restaurants"
              aria-label="Search restaurants"
            />
          </label>
        )}
      </div>
      {list.length === 0 && <p className="muted">No restaurants are open right now.</p>}
      {list.length > 0 && filteredList.length === 0 && (
        <p className="muted" role="status">No restaurants match “{query.trim()}”. Try another search.</p>
      )}
      <div className="grid">
        {filteredList.map((r) => (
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
