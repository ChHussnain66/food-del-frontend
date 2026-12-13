import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Restaurants from './pages/customer/Restaurants';
import Menu from './pages/customer/Menu';
import MyOrders from './pages/customer/MyOrders';
import TrackOrder from './pages/customer/TrackOrder';
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import RiderDashboard from './pages/rider/RiderDashboard';

const HOME_BY_ROLE = { customer: '/restaurants', restaurant: '/restaurant', rider: '/rider' };

// Only lets in users with the right role
function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  return children;
}

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? HOME_BY_ROLE[user.role] : '/login'} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/restaurants" element={<Protected role="customer"><Restaurants /></Protected>} />
          <Route path="/restaurants/:id" element={<Protected role="customer"><Menu /></Protected>} />
          <Route path="/orders" element={<Protected role="customer"><MyOrders /></Protected>} />
          <Route path="/orders/:id" element={<Protected role="customer"><TrackOrder /></Protected>} />

          <Route path="/restaurant" element={<Protected role="restaurant"><RestaurantDashboard /></Protected>} />
          <Route path="/rider" element={<Protected role="rider"><RiderDashboard /></Protected>} />

          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </>
  );
}
