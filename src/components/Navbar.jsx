import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🍔 FoodDel</Link>
      {user && (
        <div className="nav-links">
          {user.role === 'customer' && (
            <>
              <Link to="/restaurants">Restaurants</Link>
              <Link to="/orders">My Orders</Link>
            </>
          )}
          {user.role === 'restaurant' && <Link to="/restaurant">Dashboard</Link>}
          {user.role === 'rider' && <Link to="/rider">Rider</Link>}
          <span className="muted">{user.name} ({user.role})</span>
          <button className="btn small light" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
