import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api, ApiError, tokenStore } from '../lib/api';

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  address: string | null;
};

export type RegisterInput = {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  password: string;
  password_confirmation: string;
};

type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // When the app starts: if a token is saved, ask Laravel who it belongs to
  useEffect(() => {
    (async () => {
      try {
        const token = await tokenStore.get();
        if (token) {
          const res = await api<{ data: User }>('/me');
          setUser(res.data);
        }
      } catch (e) {
        // Only forget the token if Laravel says it is invalid (not when the server is just offline)
        if (e instanceof ApiError && e.status === 401) {
          await tokenStore.clear();
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api<{ data: { user: User; token: string } }>('/login', {
      method: 'POST',
      body: { email, password },
    });
    await tokenStore.set(res.data.token);
    setUser(res.data.user);
  };

  const register = async (data: RegisterInput) => {
    const res = await api<{ data: { user: User; token: string } }>('/register', {
      method: 'POST',
      body: data,
    });
    await tokenStore.set(res.data.token);
    setUser(res.data.user);
  };

  const logout = async () => {
    try {
      await api('/logout', { method: 'POST' }); // Laravel deletes the token
    } catch {
      // even if the request fails, log out on this device
    }
    await tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}