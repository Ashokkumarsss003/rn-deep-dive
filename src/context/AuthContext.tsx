import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { verifyPin } from '../services/authService';

interface AuthContextValue {
  isAdmin: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // In-memory session only: the PIN is required again after the app is restarted.
  const [isAdmin, setIsAdmin] = useState(false);

  const login = useCallback((pin: string) => {
    const ok = verifyPin(pin);
    if (ok) setIsAdmin(true);
    return ok;
  }, []);

  const logout = useCallback(() => setIsAdmin(false), []);

  const value = useMemo(() => ({ isAdmin, login, logout }), [isAdmin, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}