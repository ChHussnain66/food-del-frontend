import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="card narrow">
      <h2>Create account</h2>
      <form onSubmit={submit} className="form">
        <input placeholder="Full name" value={form.name} onChange={set('name')} required />
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input placeholder="Phone" value={form.phone} onChange={set('phone')} />
        <input type="password" placeholder="Password (min 6)" value={form.password} onChange={set('password')} required />
        <label>I am a
          <select value={form.role} onChange={set('role')}>
            <option value="customer">Customer</option>
            <option value="restaurant">Restaurant owner</option>
            <option value="rider">Rider</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Register</button>
      </form>
      <p>Have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}
