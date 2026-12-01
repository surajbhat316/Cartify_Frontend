import { useCallback, useEffect, useState } from 'react';
import {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from '../services/authApi.js';

const AUTH_STORAGE_KEY = 'cartify_auth_v1';

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.accessToken) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Manages authenticated user session, login/register actions, token refresh,
 * and server-backed logout with safe localStorage persistence.
 */
export function useAuth() {
  const [session, setSession] = useState(readStoredSession);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, [session]);

  const clearError = useCallback(() => {
    setAuthError('');
  }, []);

  const runAuthAction = useCallback(async (actionFn) => {
    setIsSubmitting(true);
    setAuthError('');
    try {
      const nextSession = await actionFn();
      setSession(nextSession);
      return nextSession;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed.';
      setAuthError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const login = useCallback(
    ({ email, password }) => runAuthAction(() => loginUser({ email, password })),
    [runAuthAction]
  );

  const register = useCallback(
    ({ name, email, password }) => runAuthAction(() => registerUser({ name, email, password })),
    [runAuthAction]
  );

  const refresh = useCallback(async () => {
    if (!session?.refreshToken) return null;
    try {
      const nextSession = await refreshSession({ refreshToken: session.refreshToken });
      setSession(nextSession);
      return nextSession;
    } catch {
      setSession(null);
      return null;
    }
  }, [session?.refreshToken]);

  const logout = useCallback(async () => {
    const currentRefreshToken = session?.refreshToken || '';
    const currentAccessToken = session?.accessToken || '';

    setIsSubmitting(true);
    setAuthError('');
    try {
      if (currentRefreshToken) {
        await logoutUser({
          refreshToken: currentRefreshToken,
          accessToken: currentAccessToken,
        });
      }
    } catch {
      // Clear local session even if the refresh token was already revoked or expired.
    } finally {
      setSession(null);
      setIsSubmitting(false);
    }
  }, [session?.accessToken, session?.refreshToken]);

  return {
    session,
    user: session?.user || null,
    accessToken: session?.accessToken || '',
    isAuthenticated: Boolean(session?.accessToken),
    isSubmitting,
    authError,
    login,
    register,
    refresh,
    logout,
    clearError,
  };
}
