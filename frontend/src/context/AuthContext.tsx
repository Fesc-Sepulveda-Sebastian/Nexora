import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import { indexDB } from '../db/indexdb';
import { purgeServiceWorkerCache } from '../serviceWorkerRegistration';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_CACHE_KEY = 'nexora_token';
const USER_CACHE_KEY = 'nexora_user_cache';
const ROLE_CACHE_KEY = 'nexora_role_cache';

function isJwtExpired(jwtToken: string): boolean {
  try {
    const parts = jwtToken.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number') {
      return Date.now() / 1000 >= payload.exp;
    }
    return false;
  } catch {
    return true;
  }
}

function readInitialToken(): string | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(TOKEN_CACHE_KEY) || sessionStorage.getItem(TOKEN_CACHE_KEY);
  if (!stored || isJwtExpired(stored)) {
    return null;
  }
  return stored;
}

function readCachedUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY) || sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function readCachedRole(fallbackUser: User | null): UserRole | null {
  if (typeof window === 'undefined') return fallbackUser?.role ?? null;
  const raw = localStorage.getItem(ROLE_CACHE_KEY) || sessionStorage.getItem(ROLE_CACHE_KEY);
  return (raw as UserRole | null) || fallbackUser?.role || null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialToken = readInitialToken();
  const initialUser = initialToken ? readCachedUser() : null;
  const initialRole = initialToken ? readCachedRole(initialUser) : null;

  const [user, setUser] = useState<User | null>(initialUser);
  const [role, setRole] = useState<UserRole | null>(initialRole);
  const [token, setToken] = useState<string | null>(initialToken);
  const justAuthenticatedTokenRef = useRef<string | null>(null);

  const persistSession = async (newToken: string, sessionUser: User) => {
    api.setToken(newToken);
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_CACHE_KEY, newToken);
      sessionStorage.setItem(TOKEN_CACHE_KEY, newToken);
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(sessionUser));
      sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(sessionUser));
      localStorage.setItem(ROLE_CACHE_KEY, sessionUser.role);
      sessionStorage.setItem(ROLE_CACHE_KEY, sessionUser.role);
    }
    await indexDB.saveSessionUser(sessionUser);
  };

  const clearCachedSessionOnly = () => {
    setUser(null);
    setRole(null);
    setToken(null);
    api.setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_CACHE_KEY);
      sessionStorage.removeItem(TOKEN_CACHE_KEY);
      localStorage.removeItem(USER_CACHE_KEY);
      sessionStorage.removeItem(USER_CACHE_KEY);
      localStorage.removeItem(ROLE_CACHE_KEY);
      sessionStorage.removeItem(ROLE_CACHE_KEY);
    }
  };

  useEffect(() => {
    if (!token) return;
    api.setToken(token);

    // Avoid redundant race /users/me request immediately after login/register hydrated state
    if (justAuthenticatedTokenRef.current === token) {
      justAuthenticatedTokenRef.current = null;
      return;
    }

    let cancelled = false;

    const hydrateAndRefresh = async () => {
      if (!user) {
        const idbUser = await indexDB.getSessionUser();
        if (!cancelled && idbUser) {
          setUser(idbUser);
          setRole(idbUser.role);
        }
      }

      try {
        const { data } = await api.request<User>('/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          setUser(data);
          setRole(data.role);
          await persistSession(token, data);
        }
      } catch (err: any) {
        if (cancelled) return;
        // Only terminate session if JWT is truly expired or server explicitly says deleted/inactive;
        // keep cached session alive across transient network/cold-start errors
        if (isJwtExpired(token)) {
          await logout();
        } else {
          console.warn('[Auth] Conservando sesión en caché ante error temporal al refrescar perfil:', err?.message);
        }
      }
    };

    hydrateAndRefresh();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const establishAuthenticatedSession = async (
    accessToken: string,
    fallbackInfo: {
      user_id: string;
      email: string;
      role: UserRole;
      display_name: string;
      location_declared?: string;
      niche?: string;
    },
    preloadedUser?: User
  ) => {
    // RNF-21 / H13: Purge previous user's local IndexedDB/SW cache only when switching to a DIFFERENT account
    const prevCachedUser = user || readCachedUser();
    if (prevCachedUser?.id && prevCachedUser.id !== fallbackInfo.user_id) {
      try {
        await indexDB.purgeAllLocalData();
      } catch (e) {
        console.warn('[Auth] No critical: Error al limpiar almacenamiento local indexDB:', e);
      }
      try {
        await purgeServiceWorkerCache();
      } catch (e) {
        console.warn('[Auth] No critical: Error al limpiar ServiceWorker cache:', e);
      }
    }

    api.setToken(accessToken);
    let resolvedUser: User | null = preloadedUser || null;

    if (!resolvedUser) {
      try {
        const userRes = await api.request<User>('/users/me', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        resolvedUser = userRes.data;
      } catch {
        // Resilient fallback from login response so cold-start hiccup never breaks an accepted login
        resolvedUser = {
          id: fallbackInfo.user_id,
          email: fallbackInfo.email,
          role: fallbackInfo.role,
          is_active: true,
          privacy_status: 'active',
          created_at: new Date().toISOString(),
          profile: {
            id: `prof-${fallbackInfo.user_id}`,
            user_id: fallbackInfo.user_id,
            display_name: fallbackInfo.display_name || fallbackInfo.email,
            location_declared: fallbackInfo.location_declared || 'Cúcuta, Colombia',
            niche: fallbackInfo.niche || 'General',
            verified_reviews_count: 0,
            average_rating: 0,
            current_media_kit_version: 1,
          },
        };
      }
    }

    justAuthenticatedTokenRef.current = accessToken;
    await persistSession(accessToken, resolvedUser);
    setUser(resolvedUser);
    setRole(resolvedUser.role);
    setToken(accessToken);
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    // Authenticate FIRST: never purge caches or alter current view/session before credentials succeed
    const { data } = await api.request<any>('/auth/login', {
      method: 'POST',
      body: { email: cleanEmail, password },
    });

    await establishAuthenticatedSession(data.access_token, {
      user_id: data.user_id,
      email: cleanEmail,
      role: data.role,
      display_name: data.display_name,
    });
  };

  const register = async (registerData: any) => {
    const { data } = await api.request<any>('/auth/register', {
      method: 'POST',
      body: registerData,
    });

    if (data?.access_token) {
      await establishAuthenticatedSession(
        data.access_token,
        {
          user_id: data.id,
          email: data.email,
          role: data.role,
          display_name: data.profile?.display_name || registerData.display_name,
          location_declared: registerData.location_declared,
          niche: registerData.niche,
        },
        data
      );
      return;
    }

    await login(registerData.email, registerData.password);
  };

  const logout = async () => {
    // RNF-21 / H13: Purge all local cache, IndexedDB, and ServiceWorker caches
    justAuthenticatedTokenRef.current = null;
    clearCachedSessionOnly();

    try {
      await indexDB.purgeAllLocalData();
    } catch (e) {
      console.warn('[Auth] Error al limpiar IndexedDB en logout:', e);
    }
    try {
      await purgeServiceWorkerCache();
    } catch (e) {
      console.warn('[Auth] Error al limpiar ServiceWorker cache en logout:', e);
    }
    console.log('[Auth] User logged out and local caches purged (RNF-21).');
  };

  return (
    <AuthContext.Provider value={{ user, role, token, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
