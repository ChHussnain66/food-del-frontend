import { useEffect, useState } from 'react';
import api from '../../api';
import ProfileForm from './ProfileForm';
import MenuManager from './MenuManager';
import OrdersPanel from './OrdersPanel';

export default function RestaurantDashboard() {
  const [restaurant, setRestaurant] = useState(undefined); // undefined = loading, null = not created
  const [tab, setTab] = useState('orders');

  useEffect(() => {
    api.get('/restaurants/mine').then((r) => setRestaurant(r.data));
  }, []);

  if (restaurant === undefined) return <p>Loading...</p>;

  // First visit: the owner must create the restaurant profile
  if (restaurant === null) {
    return (
      <div>
        <h2>Set up your restaurant</h2>
        <ProfileForm restaurant={null} onSaved={(r) => { setRestaurant(r); setTab('menu'); }} />
      </div>
    );
  }

  return (
    <div>
      <h2>
        {restaurant.name}{' '}
        <span className={`badge ${restaurant.isOpen ? 'green' : 'red'}`}>{restaurant.isOpen ? 'Open now' : 'Closed now'}</span>
      </h2>
      <div className="tabs">
        {['orders', 'menu', 'profile'].map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'orders' ? 'Orders' : t === 'menu' ? 'Menu' : 'Profile & hours'}
          </button>
        ))}
      </div>
      {tab === 'orders' && <OrdersPanel />}
      {tab === 'menu' && <MenuManager />}
      {tab === 'profile' && <ProfileForm restaurant={restaurant} onSaved={setRestaurant} />}
    </div>
  );
}
