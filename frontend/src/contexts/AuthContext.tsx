import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

export interface User {
  id: string;
  name: string;
  displayName?: string;
  email: string;
  phoneNumber?: string;
  phoneVerified?: boolean;
  photoURL?: string;
  bio?: string;
  streamPreference?: string;
  profileComplete: boolean;
}

export interface LoginResponse {
  token?: string;
  user?: User;
  requiresOtp?: boolean;
  requiresPhoneAndOtp?: boolean;
  phoneNumber?: string;
  demoOtp?: string;
  otp?: string;
  whatsappUrl?: string;
  directChatUrl?: string;
  message?: string;
}

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  register: (name: string, email: string, password: string, phoneNumber?: string) => Promise<void>;
  sendOtp: (phoneNumber: string) => Promise<{
    success: boolean;
    message: string;
    demoOtp?: string;
    otp?: string;
    whatsappUrl?: string;
    directChatUrl?: string;
  }>;
  verifyOtp: (
    phoneNumber: string,
    otp: string,
    userData?: { name?: string; email?: string; password?: string; firebaseVerified?: boolean; firebaseUid?: string }
  ) => Promise<void>;
  verifyFirebaseOtp: (
    phoneNumber: string,
    firebaseUid?: string,
    userData?: { name?: string; email?: string; password?: string }
  ) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  forgotPassword: (emailOrPhone: string) => Promise<{
    success: boolean;
    message: string;
    email?: string;
    emailSent?: boolean;
    emailConfigured?: boolean;
    phoneNumber?: string;
    whatsappUrl?: string;
    directChatUrl?: string;
  }>;
  verifyResetOtp: (emailOrPhone: string, otp: string) => Promise<{ success: boolean; message: string }>;
  resetPassword: (
    emailOrPhone: string,
    otp: string,
    newPassword: string
  ) => Promise<{ success: boolean; message: string }>;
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

  // Restore session from JWT token in localStorage (retrieves MongoDB user record)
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

  const login = async (email: string, password: string): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>('/api/auth/login', {
      email,
      password,
    });
    if (res.data.token && res.data.user) {
      localStorage.setItem('uthink_token', res.data.token);
      setCurrentUser({
        ...res.data.user,
        profileComplete: res.data.user.profileComplete ?? false,
      });
    }
    return res.data;
  };

  const register = async (name: string, email: string, password: string, phoneNumber?: string) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/register', {
      name,
      email,
      password,
      phoneNumber,
    });
    localStorage.setItem('uthink_token', res.data.token);
    setCurrentUser({
      ...res.data.user,
      profileComplete: res.data.user.profileComplete ?? false,
    });
  };

  const sendOtp = async (phoneNumber: string) => {
    const res = await api.post<{
      success: boolean;
      message: string;
      demoOtp?: string;
      otp?: string;
      whatsappUrl?: string;
      directChatUrl?: string;
    }>('/api/auth/send-otp', {
      phoneNumber,
    });
    return res.data;
  };

  const verifyOtp = async (
    phoneNumber: string,
    otp: string,
    userData?: { name?: string; email?: string; password?: string; firebaseVerified?: boolean; firebaseUid?: string }
  ) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/verify-otp', {
      phoneNumber,
      otp,
      ...userData,
    });
    if (res.data.token) {
      localStorage.setItem('uthink_token', res.data.token);
      setCurrentUser({
        ...res.data.user,
        profileComplete: res.data.user.profileComplete ?? false,
      });
    }
  };

  const verifyFirebaseOtp = async (
    phoneNumber: string,
    firebaseUid?: string,
    userData?: { name?: string; email?: string; password?: string }
  ) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/verify-otp', {
      phoneNumber,
      firebaseVerified: true,
      firebaseUid,
      ...userData,
    });
    if (res.data.token) {
      localStorage.setItem('uthink_token', res.data.token);
      setCurrentUser({
        ...res.data.user,
        profileComplete: res.data.user.profileComplete ?? false,
      });
    }
  };

  const logout = () => {
    localStorage.removeItem('uthink_token');
    setCurrentUser(null);
  };

  /** Re-fetch the current user from MongoDB via /api/auth/me */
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

  const forgotPassword = async (emailOrPhone: string) => {
    const res = await api.post<{
      success: boolean;
      message: string;
      email?: string;
      emailSent?: boolean;
      emailConfigured?: boolean;
      phoneNumber?: string;
      whatsappUrl?: string;
      directChatUrl?: string;
    }>('/api/auth/forgot-password', {
      emailOrPhone,
    });
    return res.data;
  };

  const verifyResetOtp = async (emailOrPhone: string, otp: string) => {
    const res = await api.post<{ success: boolean; message: string }>('/api/auth/verify-reset-otp', {
      emailOrPhone,
      otp,
    });
    return res.data;
  };

  const resetPassword = async (emailOrPhone: string, otp: string, newPassword: string) => {
    const res = await api.post<{
      success: boolean;
      token?: string;
      user?: User;
      message: string;
    }>('/api/auth/reset-password', {
      emailOrPhone,
      otp,
      newPassword,
    });
    if (res.data.token && res.data.user) {
      localStorage.setItem('uthink_token', res.data.token);
      setCurrentUser({
        ...res.data.user,
        profileComplete: res.data.user.profileComplete ?? false,
      });
    }
    return {
      success: res.data.success,
      message: res.data.message,
    };
  };

  const value = {
    currentUser,
    loading,
    login,
    register,
    sendOtp,
    verifyOtp,
    verifyFirebaseOtp,
    logout,
    refreshUser,
    setCurrentUser,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
