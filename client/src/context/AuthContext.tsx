import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabaseClient, isSupabaseClientConfigured } from '../lib/supabase';
import { api, setApiAuthToken } from '../services/api';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
}

interface AuthContextType {
  user: UserProfile;
  role: UserRole;
  isAuthenticated: boolean;
  loading: boolean;
  accessToken: string | null;
  setRole: (role: UserRole) => void;
  switchRole: () => void;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signUp: (email: string, password: string, name: string) => Promise<UserProfile>;
  demoLogin: (targetRole: UserRole) => Promise<UserProfile>;
  signOut: () => Promise<void>;
}

const GUEST_CUSTOMER: UserProfile = {
  id: 'usr-customer-guest',
  email: 'aryan.patel@pulzonfan.com',
  name: 'Aryan Patel',
  role: 'customer',
  phone: '+91 98765 43210',
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(GUEST_CUSTOMER);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const applySession = async (token: string | null, fallbackEmail?: string, fallbackName?: string, fallbackRole?: UserRole) => {
    setApiAuthToken(token);
    setAccessToken(token);

    if (!token) {
      setUser(GUEST_CUSTOMER);
      setIsAuthenticated(false);
      return;
    }

    try {
      const me = await api.getMe(token);
      setUser({
        id: me.id,
        email: me.email,
        name: me.name,
        role: me.role,
        phone: me.role === 'admin' ? '+91 90000 12345' : '+91 98765 43210',
      });
      setIsAuthenticated(true);
    } catch {
      if (fallbackEmail) {
        setUser({
          id: 'session-user',
          email: fallbackEmail,
          name: fallbackName || fallbackEmail,
          role: fallbackRole || 'customer',
        });
        setIsAuthenticated(true);
      } else {
        setApiAuthToken(null);
        setAccessToken(null);
        setUser(GUEST_CUSTOMER);
        setIsAuthenticated(false);
      }
    }
  };

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        if (isSupabaseClientConfigured && supabaseClient) {
          const { data } = await supabaseClient.auth.getSession();
          const session = data.session;
          if (mounted && session?.access_token) {
            await applySession(
              session.access_token,
              session.user.email,
              (session.user.user_metadata as any)?.full_name,
              ((session.user.app_metadata as any)?.role === 'admin' ? 'admin' : 'customer')
            );
          }
        } else {
          const localToken = localStorage.getItem('pulzon_local_token');
          if (mounted && localToken) {
            await applySession(localToken);
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    if (isSupabaseClientConfigured && supabaseClient) {
      const { data: sub } = supabaseClient.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return;
        if (session?.access_token) {
          await applySession(
            session.access_token,
            session.user.email,
            (session.user.user_metadata as any)?.full_name,
            ((session.user.app_metadata as any)?.role === 'admin' ? 'admin' : 'customer')
          );
        } else {
          await applySession(null);
        }
      });
      return () => {
        mounted = false;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<UserProfile> => {
    if (isSupabaseClientConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error || !data.session) {
        throw new Error(error?.message || 'Invalid login credentials');
      }
      const token = data.session.access_token;
      setApiAuthToken(token);
      setAccessToken(token);
      const me = await api.getMe(token);
      const profile: UserProfile = {
        id: me.id,
        email: me.email,
        name: me.name,
        role: me.role,
        phone: me.role === 'admin' ? '+91 90000 12345' : '+91 98765 43210',
      };
      setUser(profile);
      setIsAuthenticated(true);
      return profile;
    }

    const token = email.toLowerCase().includes('admin') ? 'local-admin-token' : 'local-customer-token';
    localStorage.setItem('pulzon_local_token', token);
    setApiAuthToken(token);
    setAccessToken(token);
    const me = await api.getMe(token);
    const profile: UserProfile = { ...me, phone: '+91 98765 43210' };
    setUser(profile);
    setIsAuthenticated(true);
    return profile;
  };

  const signUp = async (email: string, password: string, name: string): Promise<UserProfile> => {
    if (isSupabaseClientConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) throw new Error(error.message);
      if (data.session) {
        const token = data.session.access_token;
        setApiAuthToken(token);
        setAccessToken(token);
        const profile: UserProfile = {
          id: data.user?.id || 'new-user',
          email,
          name,
          role: 'customer',
        };
        setUser(profile);
        setIsAuthenticated(true);
        return profile;
      }
      throw new Error('Account created! Please confirm your email before signing in.');
    }

    return signIn(email, password);
  };

  const demoLogin = async (targetRole: UserRole): Promise<UserProfile> => {
    if (targetRole === 'admin') {
      return signIn('admin@pulzon.in', 'PulzonAdmin#2026');
    }
    return signIn('aryan.patel@pulzonfan.com', 'PulzonUser#2026');
  };

  const signOut = async () => {
    if (isSupabaseClientConfigured && supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    localStorage.removeItem('pulzon_local_token');
    setApiAuthToken(null);
    setAccessToken(null);
    setUser(GUEST_CUSTOMER);
    setIsAuthenticated(false);
  };

  const setRole = (newRole: UserRole) => {
    demoLogin(newRole).catch(console.error);
  };

  const switchRole = () => {
    demoLogin(user.role === 'customer' ? 'admin' : 'customer').catch(console.error);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user.role,
        isAuthenticated,
        loading,
        accessToken,
        setRole,
        switchRole,
        signIn,
        signUp,
        demoLogin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
