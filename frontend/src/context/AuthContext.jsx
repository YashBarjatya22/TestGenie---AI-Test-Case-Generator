import { createContext, useContext, useMemo, useState } from 'react';

import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('testgenie_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('testgenie_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authLoading, setAuthLoading] = useState(false);

  const login = async (payload) => {
    setAuthLoading(true);
    try {
      const { data } = await api.post('/auth/login', payload);
      localStorage.setItem('testgenie_token', data.token);
      localStorage.setItem('testgenie_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    } finally {
      setAuthLoading(false);
    }
  };

  const signup = async (payload) => {
    setAuthLoading(true);
    try {
      const { data } = await api.post('/auth/signup', payload);
      localStorage.setItem('testgenie_token', data.token);
      localStorage.setItem('testgenie_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('testgenie_token');
    localStorage.removeItem('testgenie_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      authLoading,
      login,
      signup,
      logout,
    }),
    [token, user, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
