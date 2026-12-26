import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getMe, login, logout } from '../api/auth';
import { setAuthToken, setSessionEndedHandler } from '../api/client';
import { clearToken, loadToken, saveToken } from '../storage/tokenStorage';
import type { UserProfile } from '../types/auth';
import { registerCurrentDevice, listenForTokenRefresh, unregisterCurrentDevice,
  stopTokenRefresh, } from '../utils/deviceRegistration';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: UserProfile | null;
  /** Logs in. With rememberMe the session survives closing the app. */
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  /** Reloads the profile from the backend (used after editing the profile). */
  refreshUser: () => Promise<void>;
  /** Switch to the new token after a password change (keeps "remember me" as it was). */
  replaceToken: (token: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<UserProfile | null>(null);

  // Forget the session on this device
  const endSession = useCallback(async () => {
    stopTokenRefresh();
    setAuthToken(null);
    setUser(null);
    setStatus('signedOut');
    try {
      await clearToken();
    } catch {
      // nothing else we can do
    }
  }, []);

  // If any request says the token is expired/revoked or the account is deactivated
  useEffect(() => {
    setSessionEndedHandler(() => {
      endSession();
    });
    return () => setSessionEndedHandler(null);
  }, [endSession]);

  // On app start: if a token was remembered, check it is still valid
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let saved: string | null = null;
      try {
        saved = await loadToken();
      } catch {
        saved = null;
      }
      if (!saved) {
        if (!cancelled) setStatus('signedOut');
        return;
      }
      setAuthToken(saved);
      try {
        const me = await getMe();
        if (!cancelled) {
          setUser(me); 
          setStatus('signedIn');
        }
      } catch {
        // 401 is already handled by endSession. For other errors
        // (e.g. backend not running) just show the login screen.
        if (!cancelled) {
          setAuthToken(null);
          setStatus('signedOut');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const res = await login(email, password);
    setAuthToken(res.accessToken);
    try {
      const me = await getMe();
      if (rememberMe) {
        await saveToken(res.accessToken);
      } else {
        await clearToken();
      }
      setUser(me);
      setStatus('signedIn');
    } catch (e) {
      setAuthToken(null);
      throw e;
    }
  }, []);

  useEffect(() => {
  if (status !== 'signedIn') {
    return;
  }

  registerCurrentDevice().catch((error) => {
    console.error('Device registration failed:', error);
  });

  const unsubscribe = listenForTokenRefresh();

  return unsubscribe;
  }, [status]);

  const signOut = useCallback(async () => {
  try {
    await unregisterCurrentDevice();
  } catch (error) {
    console.error('Device removal failed:', error);
  }

  try {
    await logout();
  } catch {
    // Still log out locally if the server cannot be reached.
  }

  await endSession();
}, [endSession]);

  const refreshUser = useCallback(async () => {
    setUser(await getMe());
  }, []);

  const replaceToken = useCallback(async (token: string) => {
    setAuthToken(token);
    try {
      // Only save it if the old one was saved ("remember me" was on)
      if (await loadToken()) await saveToken(token);
    } catch {
      // the new token still works until the app is closed
    }
  }, []);

  const value = useMemo(
    () => ({ status, user, signIn, signOut, refreshUser, replaceToken }),
    [status, user, signIn, signOut, refreshUser, replaceToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}