
"use client";

import * as React from 'react';
import type { User } from '@/lib/types';
import { useUsers } from './use-users';

const AUTH_STORAGE_KEY = 'shelfmaster-auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User | null>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const { users, setUsers } = useUsers();

  React.useEffect(() => {
    try {
      const storedUser = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Failed to load user from session storage', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (username: string, password: string): Promise<User | null> => {
    // In a real app, you'd hash the password and compare. Here we do a simple check.
    const foundUser = users.find(u => u.username === username && u.password === password);
    
    if (foundUser) {
      const loggedInUser: User = { ...foundUser, lastLogin: new Date().toISOString() };
      delete loggedInUser.password; // Never store password in state/session
      
      setUser(loggedInUser);
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedInUser));

      // Update last login in the main user list
      const updatedUsers = users.map(u => u.id === foundUser.id ? { ...u, lastLogin: loggedInUser.lastLogin } : u);
      setUsers(updatedUsers);

      return loggedInUser;
    }
    
    return null;
  };

  const logout = () => {
    setUser(null);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  };
  
  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    if (!user) return false;

    // Find the full user object with password from the source
    const userInDb = users.find(u => u.id === user.id);
    if (!userInDb || userInDb.password !== currentPassword) {
      return false;
    }

    // Update password in the main users list
    const updatedUsers = users.map(u => 
      u.id === user.id ? { ...u, password: newPassword } : u
    );
    setUsers(updatedUsers);

    return true;
  };

  const value = { user, loading, login, logout, changePassword };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
