'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Address } from './types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updatedData: Partial<User>) => void;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setUser(null);
      window.location.href = '/';
    }
  };

  const updateUser = (updatedData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedData });
    }
  };

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!user) {
      // If not logged in, maintain local wishlist in localStorage
      try {
        const localWish = JSON.parse(localStorage.getItem('inkthread_wishlist') || '[]');
        const exists = localWish.includes(productId);
        let updated: string[];
        if (exists) {
          updated = localWish.filter((id: string) => id !== productId);
        } else {
          updated = [...localWish, productId];
        }
        localStorage.setItem('inkthread_wishlist', JSON.stringify(updated));
        return !exists;
      } catch {
        return false;
      }
    }

    try {
      const exists = user.wishlist?.includes(productId);
      const updatedWishlist = exists
        ? user.wishlist.filter((id) => id !== productId)
        : [...(user.wishlist || []), productId];

      setUser({ ...user, wishlist: updatedWishlist });

      await fetch('/api/auth/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wishlist: updatedWishlist }),
      });

      return !exists;
    } catch {
      return false;
    }
  };

  const isInWishlist = (productId: string): boolean => {
    if (user) {
      return Boolean(user.wishlist?.includes(productId));
    }
    if (typeof window !== 'undefined') {
      try {
        const localWish = JSON.parse(localStorage.getItem('inkthread_wishlist') || '[]');
        return localWish.includes(productId);
      } catch {
        return false;
      }
    }
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        refreshSession,
        logout,
        updateUser,
        toggleWishlist,
        isInWishlist,
      }}
    >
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
