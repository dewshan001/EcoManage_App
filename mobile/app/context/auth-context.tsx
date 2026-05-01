import React, { createContext, useContext, useMemo, useState } from 'react';

type UserRole = 'guest' | 'admin';

type User = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  token: string;
};

type AuthContextValue = {
  user: User | null;
  role: UserRole;
  login: (userData: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('guest');

  const value = useMemo(
    () => ({
      user,
      role,
      login: (userData: User) => {
        setUser(userData);
        setRole(userData.role);
      },
      logout: () => {
        setUser(null);
        setRole('guest');
      },
    }),
    [user, role]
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
