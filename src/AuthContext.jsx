import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from './api';

const AuthContext = createContext(null);

// Keeps the logged-in user and one Socket.IO connection for the whole app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!user || !token) return;
    // Dev: same host (Vite forwards it). Production: the Render backend.
    const s = API_URL ? io(API_URL, { auth: { token } }) : io({ auth: { token } });
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [user?._id]);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, socket, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Listen to a socket event while the component is on screen
export function useSocketEvent(event, handler) {
  const { socket } = useAuth();
  const saved = useRef(handler);
  saved.current = handler;
  useEffect(() => {
    if (!socket) return;
    const fn = (...args) => saved.current(...args);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [socket, event]);
}

// Join an order's room (for live location + chat). Re-joins after reconnects.
export function useOrderRoom(orderId) {
  const { socket } = useAuth();
  useEffect(() => {
    if (!socket || !orderId) return;
    const join = () => socket.emit('order:join', orderId);
    join();
    socket.on('connect', join);
    return () => {
      socket.off('connect', join);
      socket.emit('order:leave', orderId);
    };
  }, [socket, orderId]);
}
