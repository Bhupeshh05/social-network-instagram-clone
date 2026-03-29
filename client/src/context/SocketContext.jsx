import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (user) {
      const s = io('http://localhost:3001', { withCredentials: true });
      s.on('connect', () => {
        s.emit('user-online', user.id);
      });
      setSocket(s);
      return () => s.disconnect();
    }
  }, [user]);

  const addToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  return (
    <SocketContext.Provider value={{ socket, toasts, addToast }}>
      {children}
      {toasts.map(t => (
        <div key={t.id} className="toast">{t.message}</div>
      ))}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
