'use client';

/**
 * Authentication Context Provider
 * -------------------------------
 * Tracks the currently signed-in user, exposes login/register/logout/refresh
 * actions, checks admin/OAuth bootstrap status, and keeps JWT tokens in memory.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { apiRequest, getAuthToken, setAuthToken } from './api';

export interface BootstrapStatus {
  adminExists: boolean;
  envAdminConfigured: boolean;
  googleOAuthConfigured: boolean;
  stripeConfigured: boolean;
  aiConfigured: boolean;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  bootstrapStatus: BootstrapStatus;
  refreshBootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address?: string;
  }) => Promise<User>;
  logout: () => void;
  loginWithGoogle: (signUp?: boolean) => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const DEFAULT_BOOTSTRAP: BootstrapStatus = {
  adminExists: true,
  envAdminConfigured: false,
  googleOAuthConfigured: false,
  stripeConfigured: false,
  aiConfigured: true,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus>(DEFAULT_BOOTSTRAP);

  const refreshBootstrap = useCallback(async () => {
    try {
      const status = await apiRequest<BootstrapStatus>('/api/auth/bootstrap-status');
      setBootstrapStatus(status);
    } catch {
      // Keep previous status if offline
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshBootstrap();
      if (!getAuthToken() && new URLSearchParams(window.location.search).has('google')) {
        const res = await fetch('/api/better-auth/token');
        if (res.ok) setAuthToken((await res.json()).token);
      }
      if (getAuthToken()) {
        try {
          const res = await apiRequest<{ user: User }>('/api/auth/me');
          if (active) setUser(res.user);
        } catch {
          setAuthToken(null);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshBootstrap]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: { name: string; email: string; password: string; phone: string; address?: string }) => {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setAuthToken(res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const loginWithGoogle = useCallback(async (signUp = false) => {
    const res = await fetch('/api/better-auth/sign-in/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'google',
        requestSignUp: signUp,
        callbackURL: `${window.location.origin}/login?google=1`,
        errorCallbackURL: `${window.location.origin}/login`,
      }),
    });
    const data = await res.json();
    if (data.url) window.location.assign(data.url);
  }, []);

  const logout = useCallback(() => {
    fetch('/api/better-auth/sign-out', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        bootstrapStatus,
        refreshBootstrap,
        login,
        register,
        logout,
        loginWithGoogle,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}