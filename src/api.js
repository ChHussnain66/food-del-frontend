import axios from 'axios';

// All REST calls go through this. The JWT is added automatically.
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any axios error into a readable message
export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';

export default api;
