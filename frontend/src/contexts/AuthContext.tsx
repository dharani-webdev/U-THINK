import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

export interface User {
  id: string;
  name: string;
  displayName?: string;
  email: string;
  photoURL?: string;
  bio?: string;
  streamPreference?: string;
  profileComplete: boolean;
}

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from JWT token in localStorage
  useEffect(() => {
    const token = localStorage.getItem('uthink_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get<User>('/api/auth/me')
      .then((res) => {
        setCurrentUser({
          ...res.data,
          profileComplete: res.data.profileComplete ?? false,
        });
      })
      .catch(() => {
        // Token invalid or expired
        localStorage.removeItem('uthink_token');
        setCurrentUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/login', {
      email,
      password,
    });
    localStorage.setItem('uthink_token', res.data.token);
    setCurrentUser({
      ...res.data.user,
      profileComplete: res.data.user.profileComplete ?? false,
    });
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/register', {
      name,
      email,
      password,
    });
    localStorage.setItem('uthink_token', res.data.token);
    setCurrentUser({
      ...res.data.user,
      profileComplete: res.data.user.profileComplete ?? false,
    });
  };

  const logout = () => {
    localStorage.removeItem('uthink_token');
    setCurrentUser(null);
  };

  /** Re-fetch the current user from /api/auth/me (e.g. after profile update) */
  const refreshUser = async () => {
    try {
      const res = await api.get<User>('/api/auth/me');
      setCurrentUser({
        ...res.data,
        profileComplete: res.data.profileComplete ?? false,
      });
    } catch {
      // ignore
    }
  };

  const value = {
    currentUser,
    loading,
    login,
    register,
    logout,
    refreshUser,
    setCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
