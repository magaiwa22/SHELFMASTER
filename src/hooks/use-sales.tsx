
"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import type { Sale, CartItem, PaymentMethod } from '@/lib/types';
import { useToast } from './use-toast';
import { db } from '@/lib/db';

interface SalesContextType {
  sales: Sale[];
  addSale: (items: CartItem[], total: number, paymentMethod: PaymentMethod) => void;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);


export function SalesProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    async function loadSales() {
        try {
            const salesFromDb = await db.getAll('sales');
            setSales(salesFromDb);
        } catch (error) {
            console.error("Failed to load sales from IndexedDB", error);
            setSales([]);
        }
    }
    loadSales();
  }, []);


  const addSale = async (items: CartItem[], total: number, paymentMethod: PaymentMethod) => {
    const newSale: Sale = { 
        id: `sale_${Date.now()}`,
        date: new Date().toISOString(),
        items,
        total,
        paymentMethod
    };
    await db.set('sales', newSale);
    const allSales = await db.getAll('sales');
    setSales(allSales);
  };

  return (
    <SalesContext.Provider value={{ sales, addSale }}>
        {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const context = useContext(SalesContext);
  if (context === undefined) {
    throw new Error('useSales must be used within a SalesProvider');
  }
  return context;
}
