import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { safeGetItem, safeSetItem, safeRemoveItem } from '@/utils/safe-storage';

type UserRole = 'guest' | 'admin' | 'user' | 'manager' | 'worker';

type User = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  address?: string;
  profilePicture?: string;
  token: string;
};

type AuthContextValue = {
  user: User | null;
  role: UserRole;
  loading: boolean;
  login: (userData: User) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updatedData: Partial<User>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('guest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStoredUser = async () => {
      try {
        const storedUser = await safeGetItem('user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            if (userData && userData.token) {
              setUser(userData);
              setRole(userData.role || 'user');
            }
          } catch (parseError) {
            console.warn('Failed to parse stored user data:', parseError);
            await safeRemoveItem('user'); // Clear corrupted data
          }
        }
      } catch (error) {
        console.error('Error in loadStoredUser:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStoredUser();
  }, []);

  const value = useMemo(
    () => ({
      user,
      role,
      loading,
      login: async (userData: User) => {
        try {
          await safeSetItem('user', JSON.stringify(userData));
          setUser(userData);
          setRole(userData.role);
        } catch (error) {
          console.error('Error saving user data:', error);
        }
      },
      logout: async () => {
        try {
          await safeRemoveItem('user');
          setUser(null);
          setRole('guest');
        } catch (error) {
          console.error('Error removing user data:', error);
        }
      },
      updateProfile: async (updatedData: Partial<User>) => {
        if (!user) return;
        const newUser = { ...user, ...updatedData };
        try {
          await safeSetItem('user', JSON.stringify(newUser));
          setUser(newUser);
          if (updatedData.role) setRole(updatedData.role as UserRole);
        } catch (error) {
          console.error('Error updating user data in storage:', error);
        }
      },
    }),
    [user, role, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export default AuthProvider;
