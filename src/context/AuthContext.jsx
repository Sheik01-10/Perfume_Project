import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authApi, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';
import { useShowToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const showToast = useShowToast();

  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return token && saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(() => {
    try {
      return Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const persistSession = useCallback((token, userData) => {
    try {
      if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
      if (userData) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearSession = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        setUser(null);
        setLoading(false);
        return null;
      }
      const data = await authApi.getMe();
      setUser(data.user);
      persistSession(null, data.user);
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession, persistSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await authApi.login({ email, password });
      persistSession(data.token, data.user);
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name}!`);
      return data.user;
    },
    [persistSession, showToast]
  );

  const register = useCallback(
    async ({ name, email, password, phone }) => {
      const data = await authApi.register({ name, email, password, phone });
      persistSession(data.token, data.user);
      setUser(data.user);
      showToast(`Welcome to Fragrance Hub, ${data.user.name}!`);
      return data.user;
    },
    [persistSession, showToast]
  );

  const logout = useCallback(() => {
    clearSession();
    showToast('You have signed out of Fragrance Hub.', 'info');
  }, [clearSession, showToast]);

  const updateUserState = useCallback(
    (updatedUser) => {
      setUser(updatedUser);
      persistSession(null, updatedUser);
    },
    [persistSession]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      updateUserState,
    }),
    [user, loading, login, register, logout, refreshUser, updateUserState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
