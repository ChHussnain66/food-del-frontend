import axios from 'axios';

// Backend address.
// - Development (npm run dev): empty, so requests go to /api and Vite forwards
//   them to localhost:5000.
// - Production (npm run build / Vercel / Netlify): the Render backend below.
// You can override it with a VITE_API_URL environment variable on your host.
const RENDER_BACKEND = 'https://food-del-backend-3wje.onrender.com';
export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? RENDER_BACKEND : '')).replace(/\/$/, '');

// All REST calls go through this. The JWT is added automatically.
const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any axios error into a readable message
export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';

export default api;
