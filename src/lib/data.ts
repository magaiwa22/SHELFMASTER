import type { Product, User } from './types';

export const mockProducts: Product[] = [];


export const mockUsers: User[] = [
    {
      id: 'user_1',
      username: 'admin',
      password: 'password123',
      role: 'admin',
      lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user_2',
      username: 'cashier1',
      password: 'password123',
      role: 'cashier',
      lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'user_3',
        username: 'cashier2',
        password: 'password123',
        role: 'cashier',
    }
];
