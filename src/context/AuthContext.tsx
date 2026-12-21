'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

export interface User {
  _id: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  role: 'owner' | 'tenant';
  tenantRef?: string;
}

export interface TenantData {
  _id: string;
  name: string;
  mobileNumber: string;
  aadhaarNumber: string;
  roomNumber: string;
  monthlyRent: number;
  deposit: number;
  moveInDate: string;
  status: string;
  property?: {
    _id: string;
    name: string;
    address: string;
    propertyType: string;
  };
  owner?: {
    _id: string;
    name: string;
    email: string;
    mobileNumber: string;
  };
}

interface AuthContextType {
  user: User | null;
  tenant: TenantData | null;
  token: string | null;
  isLoading: boolean;
  ownerLogin: (email: string, password: string) => Promise<void>;
  tenantLogin: (mobileNumber: string, password: string) => Promise<void>;
  logout: () => void;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async (authToken: string) => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.data.user);
        setTenant(res.data.data.tenant || null);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      setTenant(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      fetchCurrentUser(storedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const ownerLogin = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/owner/login', { email, password });
      if (res.data.success) {
        const { token: newTok, user: userData } = res.data.data;
        localStorage.setItem('token', newTok);
        setToken(newTok);
        setUser(userData);
        setTenant(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const tenantLogin = async (mobileNumber: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/tenant/login', { mobileNumber, password });
      if (res.data.success) {
        const { token: newTok, user: userData, tenant: tenantData } = res.data.data;
        localStorage.setItem('token', newTok);
        setToken(newTok);
        setUser(userData);
        setTenant(tenantData || null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    const redirectPath = user?.role === 'owner' ? '/admin/login' : '/login';
    try {
      await api.post('/auth/logout');
    } catch {
      // continue redirecting even if request fails
    }
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTenant(null);
    window.location.href = redirectPath;
  };

  const refetchUser = async () => {
    if (token) {
      await fetchCurrentUser(token);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        token,
        isLoading,
        ownerLogin,
        tenantLogin,
        logout,
        refetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
