import { useState } from 'react';
import { GEOCODE_COUNTRY } from '../config';

// Free address search using OpenStreetMap Nominatim (no API key needed).
// Calls onSelect({ lat, lng, label }) when the user picks a result.
export default function AddressSearch({ onSelect, placeholder = 'Search an address, area or landmark' }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('');

  const search = async () => {
    if (query.trim().length < 3) return setStatus('Type at least 3 letters');
    setStatus('Searching...');
    setResults([]);
    try {
      const params = new URLSearchParams({ format: 'json', limit: '5', q: query });
      if (GEOCODE_COUNTRY) params.set('countrycodes', GEOCODE_COUNTRY);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
      const data = await res.json();
      if (data.length === 0) {
        setStatus('Not found. Try a nearby area or landmark name, or click the map instead.');
      } else {
        setStatus('');
        setResults(data);
      }
    } catch {
      setStatus('Search failed. Check your internet connection, or click the map instead.');
    }
  };

  const pick = (r) => {
    onSelect({ lat: Number(r.lat), lng: Number(r.lon), label: r.display_name });
    setResults([]);
    setQuery('');
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setStatus('Your browser does not support location');
    setStatus('Getting your location...');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const point = { lat: p.coords.latitude, lng: p.coords.longitude };
        const label = await reverseGeocode(point);
        setStatus('');
        onSelect({ ...point, label });
      },
      (err) => setStatus(`Location error: ${err.message}`),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="address-search">
      {/* A div (not a form) so this also works inside other forms */}
      <div className="row">
        <input
          value={query}
          placeholder={placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              search();
            }
          }}
        />
        <button type="button" className="btn small" onClick={search}>Search</button>
      </div>
      <button type="button" className="btn small light" onClick={useMyLocation}>📍 Use my current location</button>
      {status && <p className="muted">{status}</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((r) => (
            <li key={r.place_id} onClick={() => pick(r)}>{r.display_name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Turn coordinates into a readable address (used after a map click too)
export async function reverseGeocode({ lat, lng }) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    return data.display_name || '';
  } catch {
    return '';
  }
}
