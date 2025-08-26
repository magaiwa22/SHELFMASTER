
"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import type { StockLog } from '@/lib/types';
import { useToast } from './use-toast';
import { db } from '@/lib/db';

interface StockLogContextType {
  stockLog: StockLog[];
  addStockLogEntry: (entry: Omit<StockLog, 'id' | 'date'>) => void;
}

const StockLogContext = createContext<StockLogContextType | undefined>(undefined);

export function StockLogProvider({ children }: { children: React.ReactNode }) {
  const [stockLog, setStockLogState] = useState<StockLog[]>([]);

  useEffect(() => {
    async function loadStockLog() {
        try {
            const logFromDb = await db.getAll('stockLog');
            setStockLogState(logFromDb);
        } catch (error) {
            console.error("Failed to load stock log from IndexedDB", error);
            setStockLogState([]);
        }
    }
    loadStockLog();
  }, []);


  const addStockLogEntry = async (entry: Omit<StockLog, 'id' | 'date'>) => {
    const newEntry: StockLog = {
      ...entry,
      id: `log_${Date.now()}`,
      date: new Date().toISOString(),
    };
    await db.set('stockLog', newEntry);
    const allLogs = await db.getAll('stockLog');
    setStockLogState(allLogs);
  };
  
  return (
    <StockLogContext.Provider value={{ stockLog, addStockLogEntry }}>
      {children}
    </StockLogContext.Provider>
  )
}

export function useStockLog() {
  const context = useContext(StockLogContext);
  if (context === undefined) {
    throw new Error('useStockLog must be used within a StockLogProvider');
  }
  return context;
}
