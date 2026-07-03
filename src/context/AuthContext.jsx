import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // onAuthStateChanged returns the Firebase unsubscribe function directly.
    // Our service wrapper resolves the admin user (claim check + Firestore read)
    // before calling the callback, so this handler only ever receives a fully
    // resolved admin object or null — never a raw Firebase User.
    const unsubscribe = authService.onAuthStateChanged((resolvedUser) => {
      setUser(resolvedUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  // rememberMe is forwarded to authService.signIn which calls Firebase's
  // setPersistence before sign-in. Firebase manages the session token itself —
  // no manual localStorage/sessionStorage writes are needed here.
  const login = useCallback(async (email, password, rememberMe) => {
    setLoading(true);
    setError(null);
    try {
      const authUser = await authService.signIn(email, password, rememberMe);
      setUser(authUser);
      return authUser;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.signOutUser();
    setUser(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), initializing, loading, error, login, logout, clearError }),
    [user, initializing, loading, error, login, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
