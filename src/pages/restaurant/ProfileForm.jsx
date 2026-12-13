import { useState } from 'react';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import AddressSearch, { reverseGeocode } from '../../components/AddressSearch';

// Restaurant name, address, map location and opening hours
export default function ProfileForm({ restaurant, onSaved }) {
  const [form, setForm] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    address: restaurant?.address || '',
    openTime: restaurant?.openTime || '09:00',
    closeTime: restaurant?.closeTime || '22:00',
  });
  const [location, setLocation] = useState(restaurant ? { lat: restaurant.lat, lng: restaurant.lng } : null);
  const [focus, setFocus] = useState(null);
  const [msg, setMsg] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onAddressFound = ({ lat, lng, label }) => {
    setLocation({ lat, lng });
    setFocus({ lat, lng });
    setForm((f) => ({ ...f, address: label }));
  };

  const onMapClick = async (point) => {
    setLocation(point);
    const label = await reverseGeocode(point);
    if (label) setForm((f) => ({ ...f, address: label }));
  };

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!location) return setMsg('Click the map to set your restaurant location');
    try {
      const { data } = await api.put('/restaurants/mine', { ...form, ...location });
      setMsg('Saved ✓');
      onSaved(data);
    } catch (err) {
      setMsg(errMsg(err));
    }
  };

  return (
    <form onSubmit={save} className="card form">
      <input placeholder="Restaurant name" value={form.name} onChange={set('name')} required />
      <input placeholder="Short description" value={form.description} onChange={set('description')} />
      <input placeholder="Address" value={form.address} onChange={set('address')} />
      <div className="row">
        <label>Opens <input type="time" value={form.openTime} onChange={set('openTime')} required /></label>
        <label>Closes <input type="time" value={form.closeTime} onChange={set('closeTime')} required /></label>
      </div>
      <p className="muted">Same hours every day. Set both to the same time to stay open 24 hours.</p>
      <p className="muted">Find your restaurant location (search, use your location, or click the map):</p>
      <AddressSearch onSelect={onAddressFound} />
      <MapView
        height={260}
        focus={focus}
        onClick={onMapClick}
        markers={[location && { key: 'r', ...location, color: '#f97316', label: form.name || 'Restaurant' }]}
      />
      {msg && <p className={msg.startsWith('Saved') ? 'success' : 'error'}>{msg}</p>}
      <button className="btn">Save</button>
    </form>
  );
}
