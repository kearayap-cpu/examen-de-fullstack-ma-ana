import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('asere_user') || 'null'); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('asere_token'));

  useEffect(() => {
    const savedUser = localStorage.getItem('asere_user');
    const savedToken = localStorage.getItem('asere_token');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('asere_user');
      }
    }
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('asere_user', JSON.stringify(userData));
    if (jwtToken) {
      localStorage.setItem('asere_token', jwtToken);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('asere_user');
    localStorage.removeItem('asere_token');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('asere_user', JSON.stringify(userData));
  };

  const isAdmin = () => user?.role === 'ADMIN';
  const isVendedor = () => user?.role === 'VENDEDOR';
  const isCliente = () => user?.role === 'CLIENTE' || (!user?.role && user);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, isAdmin, isVendedor, isCliente }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
