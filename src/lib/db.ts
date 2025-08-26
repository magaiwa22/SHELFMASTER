
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Product, User, Sale, StockLog } from './types';

const DB_NAME = 'ShelfMasterDB';
const DB_VERSION = 1;

interface ShelfMasterDB extends DBSchema {
  products: {
    key: string;
    value: Product;
    indexes: { 'by-category': string };
  };
  users: {
    key: string;
    value: User;
    indexes: { 'by-username': string };
  };
  sales: {
    key: string;
    value: Sale;
    indexes: { 'by-date': string };
  };
  stockLog: {
    key: string;
    value: StockLog;
    indexes: { 'by-date': string };
  };
}

let dbPromise: Promise<IDBPDatabase<ShelfMasterDB>>;

function getDb(): Promise<IDBPDatabase<ShelfMasterDB>> {
    if (!dbPromise) {
        dbPromise = openDB<ShelfMasterDB>(DB_NAME, DB_VERSION, {
            upgrade(db) {
              if (!db.objectStoreNames.contains('products')) {
                const productStore = db.createObjectStore('products', { keyPath: 'id' });
                productStore.createIndex('by-category', 'category');
              }
              if (!db.objectStoreNames.contains('users')) {
                const userStore = db.createObjectStore('users', { keyPath: 'id' });
                userStore.createIndex('by-username', 'username');
              }
              if (!db.objectStoreNames.contains('sales')) {
                const saleStore = db.createObjectStore('sales', { keyPath: 'id' });
                saleStore.createIndex('by-date', 'date');
              }
              if (!db.objectStoreNames.contains('stockLog')) {
                const stockLogStore = db.createObjectStore('stockLog', { keyPath: 'id' });
                stockLogStore.createIndex('by-date', 'date');
              }
            },
        });
    }
    return dbPromise;
}

type StoreName = keyof ShelfMasterDB['objectStores'];

async function get<T extends StoreName>(storeName: T, key: string): Promise<ShelfMasterDB['objectStores'][T]['value'] | undefined> {
    const db = await getDb();
    return db.get(storeName, key);
}

async function getAll<T extends StoreName>(storeName: T): Promise<ShelfMasterDB['objectStores'][T]['value'][]> {
    const db = await getDb();
    return db.getAll(storeName);
}

async function set<T extends StoreName>(storeName: T, value: ShelfMasterDB['objectStores'][T]['value']): Promise<string> {
    const db = await getDb();
    return db.put(storeName, value);
}

async function del<T extends StoreName>(storeName: T, key: string): Promise<void> {
    const db = await getDb();
    return db.delete(storeName, key);
}

async function clear(storeName: StoreName): Promise<void> {
    const db = await getDb();
    return db.clear(storeName);
}

export const db = {
    get,
    getAll,
    set,
    delete: del,
    clear,
};
