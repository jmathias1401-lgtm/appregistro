import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { clearAuthHeader, setAuthHeader, setupAuthInterceptor } from '../services/api';
import type { LoginCreds } from '../types';

interface AuthContextValue {
  token: string | null;
  sessionUser: string | null;
  loading: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  login: (creds: LoginCreds) => Promise<void>;
  register: (data: { nombre: string; usuario: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const isJwtExpired = (jwt: string): boolean => {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return false;
    return payload.exp <= Date.now() / 1000;
  } catch {
    return true;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    const stored = localStorage.getItem('token');
    if (stored && !isJwtExpired(stored)) {
      setAuthHeader(stored);
      return stored;
    }
    localStorage.removeItem('token');
    localStorage.removeItem('sessionUser');
    return null;
  });
  const [sessionUser, setSessionUser] = useState<string | null>(() =>
    token ? localStorage.getItem('sessionUser') : null
  );
  const [loading, setLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('sessionUser');
    clearAuthHeader();
    setToken(null);
    setSessionUser(null);
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  // Interceptar respuestas 401/403 (token expirado o revocado al iniciar sesión en otro dispositivo/app)
  useEffect(() => {
    return setupAuthInterceptor(() => {
      setAuthNotice('Tu sesión expiró o se inició sesión en otro dispositivo. Ingresa nuevamente.');
      logout();
    });
  }, [logout]);

  const login = async (creds: LoginCreds) => {
    setLoading(true);
    try {
      const { token: t, usuario } = await authService.login(creds);
      setAuthNotice(null);
      setToken(t);
      setSessionUser(usuario);
      localStorage.setItem('token', t);
      localStorage.setItem('sessionUser', usuario);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: { nombre: string; usuario: string; password: string }) => {
    setLoading(true);
    try {
      const { token: t, usuario } = await authService.register(data);
      setAuthNotice(null);
      setToken(t);
      setSessionUser(usuario);
      localStorage.setItem('token', t);
      localStorage.setItem('sessionUser', usuario);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ token, sessionUser, loading, authNotice, clearAuthNotice, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
};
