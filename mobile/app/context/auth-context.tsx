import React, { createContext, useContext, useMemo, useState } from 'react';

type UserRole = 'guest' | 'admin';

type AuthContextValue = {
  role: UserRole;
  loginAsAdmin: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>('guest');

  const value = useMemo(
    () => ({
      role,
      loginAsAdmin: () => setRole('admin'),
      logout: () => setRole('guest'),
    }),
    [role]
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
