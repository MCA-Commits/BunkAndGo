import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearStoredToken,
  fetchMeRequest,
  getStoredToken,
  loginRequest,
  logoutRequest,
  setStoredToken,
  signupRequest,
} from './authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    fetchMeRequest()
      .then((data) => {
        if (!isMounted) return;
        setUser(data.user);
        setToken(existingToken);
      })
      .catch(() => {
        if (!isMounted) return;
        clearStoredToken();
        setUser(null);
        setToken('');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
    return data.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const data = await signupRequest(payload);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (token) await logoutRequest();
    } catch {
      // Clear local session even if server logout fails.
    } finally {
      clearStoredToken();
      setToken('');
      setUser(null);
    }
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'ADMIN',
      authModalOpen,
      authModalMode,
      setAuthModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      signup,
      logout,
    }),
    [
      user,
      token,
      loading,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      signup,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
