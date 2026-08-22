import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authApi from '../api/auth.js';
import { clearAccessToken, setOnAuthFailure } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Called when token refresh fails — force logout
  const handleAuthFailure = useCallback(() => {
    setUser(null);
    clearAccessToken();
  }, []);

  // On mount: attempt to restore session via refresh token cookie
  useEffect(() => {
    setOnAuthFailure(handleAuthFailure);

    async function checkSession() {
      try {
        const data = await authApi.getMe();
        setUser(data.user);
      } catch {
        // Not authenticated — that's fine
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, [handleAuthFailure]);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (credentials) => {
    const data = await authApi.register(credentials);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the backend call fails, clear local state
    }
    clearAccessToken();
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
