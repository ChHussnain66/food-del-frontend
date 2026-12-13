import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="card narrow">
      <h2>Login</h2>
      <form onSubmit={submit} className="form">
        <input type="email" placeholder="Email" value={form.email} required
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" value={form.password} required
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="error">{error}</p>}
        <button className="btn">Login</button>
      </form>
      <p>No account? <Link to="/register">Register</Link></p>
      <div className="hint">
        <b>Demo accounts</b> (after <code>npm run seed</code>, password <code>123456</code>):<br />
        customer@test.com · pizza@test.com · biryani@test.com · rider1@test.com · rider2@test.com
      </div>
    </div>
  );
}
