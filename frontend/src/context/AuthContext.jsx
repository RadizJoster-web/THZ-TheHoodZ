import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

/**
 * Provider state autentikasi global menggunakan Sanctum Bearer token.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('thz_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('thz_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/me')
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem('thz_user', JSON.stringify(res.data.data));
      })
      .catch(() => {
        localStorage.removeItem('thz_token');
        localStorage.removeItem('thz_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/login', { email, password });
    const { token, user: userData } = res.data.data;
    localStorage.setItem('thz_token', token);
    localStorage.setItem('thz_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = async (payload) => {
    const res = await api.post('/register', payload);
    const { token, user: userData } = res.data.data;
    localStorage.setItem('thz_token', token);
    localStorage.setItem('thz_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } finally {
      localStorage.removeItem('thz_token');
      localStorage.removeItem('thz_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook untuk mengakses state autentikasi di seluruh komponen React.
 */
export function useAuth() {
  return useContext(AuthContext);
}
