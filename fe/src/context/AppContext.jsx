import React, { useState, useEffect, useCallback } from 'react';
import { AppContext } from './appContext';
import { api } from '../utils/api';

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [toasts, setToasts] = useState([]);
  const [filter, setFilter] = useState({});
  const [selectedListing, setSelectedListing] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.classList.toggle('light-theme', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(t => t === 'light' ? 'dark' : 'light'), []);

  const showToast = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await api('/auth/logout/', 'POST');
    } catch (error) {
      console.error('Logout request failed:', error);
    }
    setUser(null);
    showToast('Logged out successfully.', 'success');
  }, [showToast]);

  const handleLogin = useCallback((userData) => {
    setUser(userData);
  }, []);

  const value = {
    user, setUser,
    theme, toggleTheme,
    toasts,
    filter, setFilter,
    selectedListing, setSelectedListing,
    showToast,
    handleLogout,
    handleLogin,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
