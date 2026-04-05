// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('ag_token');
    const saved = localStorage.getItem('ag_user');
    if (token && saved) {
      try {
        setUser(JSON.parse(saved));
        // Verify token with backend silently
        authAPI.me()
          .then(r => setUser(r.data))
          .catch(() => logout()); // token expired/invalid
      } catch { logout(); }
    }
    setLoading(false);
  }, []);

  function login(token, userData) {
    localStorage.setItem('ag_token', token);
    localStorage.setItem('ag_user', JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('ag_token');
    localStorage.removeItem('ag_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
