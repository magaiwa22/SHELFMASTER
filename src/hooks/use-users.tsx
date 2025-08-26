
"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import type { User } from '@/lib/types';
import { useToast } from './use-toast';
import { mockUsers } from '@/lib/data';
import { db } from '@/lib/db';

interface UserContextType {
  users: User[];
  setUsers: (users: User[]) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (userId: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [users, setUsersState] = useState<User[]>([]);

  useEffect(() => {
    async function loadUsers() {
        try {
            let usersFromDb = await db.getAll('users');
            if(usersFromDb.length === 0) {
                await Promise.all(mockUsers.map(u => db.set('users', u)));
                usersFromDb = mockUsers;
            }
            setUsersState(usersFromDb);
        } catch (error) {
            console.error("Failed to load users from IndexedDB", error);
            setUsersState(mockUsers);
        }
    }
    loadUsers();
  }, []);

  const setUsers = async (newUsers: User[]) => {
    // This function is a bit more complex with IndexedDB as we might need to delete and add.
    // For simplicity, we'll clear and re-add. For performance, a diff-and-update would be better.
    await db.clear('users');
    await Promise.all(newUsers.map(u => db.set('users', u)));
    const allUsers = await db.getAll('users');
    setUsersState(allUsers);
  };

  const addUser = async (user: Omit<User, 'id'>) => {
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}`,
    };
    await db.set('users', newUser);
    const allUsers = await db.getAll('users');
    setUsersState(allUsers);
    toast({
      title: 'User Added',
      description: `${user.username} has been successfully created.`,
    });
  };

  const deleteUser = async (userId: string) => {
    const userName = users.find((u) => u.id === userId)?.username;
    await db.delete('users', userId);
    const allUsers = await db.getAll('users');
    setUsersState(allUsers);
    toast({
      title: 'User Deleted',
      description: `${userName || 'The user'} has been deleted.`,
    });
  };
  
  return (
    <UserContext.Provider value={{ users, setUsers, addUser, deleteUser }}>
      {children}
    </UserContext.Provider>
  )

}


export function useUsers() {
  const context = useContext(UserContext);
  if(context === undefined) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
}
