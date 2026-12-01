// Auth state — restores the saved session on launch, logs in via the existing /auth/login,
// and exposes the current user + role. Role drives navigation (design_head vs design_team).
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthAPI } from '../api/endpoints';
import { setToken, getToken, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState('');

  const doLogout = useCallback(async () => { await setToken(null); setUser(null); }, []);

  useEffect(() => { setUnauthorizedHandler(() => { setUser(null); }); }, []);

  useEffect(() => {
    (async () => {
      try {
        const t = await getToken();
        if (t) { const { user: u } = await AuthAPI.me(); setUser(u); }
      } catch { /* token invalid — stay logged out */ }
      finally { setBooting(false); }
    })();
  }, []);

  const login = useCallback(async (email, password) => {
    setError('');
    const { token, user: u } = await AuthAPI.login(email.trim(), password);
    await setToken(token);
    setUser(u);
    return u;
  }, []);

  const refreshUser = useCallback(async () => {
    try { const { user: u } = await AuthAPI.me(); setUser(u); } catch { /* ignore */ }
  }, []);

  const isHead = user?.role === 'design_head';
  return (
    <AuthContext.Provider value={{ user, isHead, booting, error, setError, login, logout: doLogout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
