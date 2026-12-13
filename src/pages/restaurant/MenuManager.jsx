import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { money } from '../../config';

const EMPTY = { name: '', description: '', price: '', category: 'General', available: true };

// Add, edit, delete and hide menu items
export default function MenuManager() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/restaurants/mine/menu').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, price: Number(form.price) };
    try {
      if (editingId) await api.put(`/restaurants/mine/menu/${editingId}`, body);
      else await api.post('/restaurants/mine/menu', body);
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (item) => {
    setEditingId(item._id);
    setForm({ name: item.name, description: item.description, price: item.price, category: item.category, available: item.available });
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    await api.delete(`/restaurants/mine/menu/${item._id}`);
    load();
  };

  return (
    <div className="two-col">
      <div>
        {items.length === 0 && <p className="muted">No items yet. Add your first one.</p>}
        {items.map((item) => (
          <div key={item._id} className="card menu-item">
            <div>
              <b>{item.name}</b> <span className="muted">· {item.category}</span>
              {!item.available && <span className="badge red">Hidden</span>}
              <div className="muted">{item.description}</div>
              <div>{money(item.price)}</div>
            </div>
            <div className="qty">
              <button className="btn small light" onClick={() => edit(item)}>Edit</button>
              <button className="btn small red" onClick={() => remove(item)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={save} className="card form">
        <h3>{editingId ? 'Edit item' : 'Add item'}</h3>
        <input placeholder="Name" value={form.name} onChange={set('name')} required />
        <input placeholder="Description" value={form.description} onChange={set('description')} />
        <input type="number" step="1" min="0" placeholder="Price (Rs)" value={form.price} onChange={set('price')} required />
        <input placeholder="Category (e.g. Pizza, Drinks)" value={form.category} onChange={set('category')} />
        <label className="check"><input type="checkbox" checked={form.available} onChange={set('available')} /> Available to order</label>
        {error && <p className="error">{error}</p>}
        <button className="btn">{editingId ? 'Update' : 'Add'}</button>
        {editingId && <button type="button" className="btn light" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
      </form>
    </div>
  );
}
