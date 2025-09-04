import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { CartItem, WishlistItem } from '../types';

const DB_NAME = 'zenith-store-db';
const DB_VERSION = 3; // Incremented version for new stores

export const CACHE_KEYS = {
    PRODUCTS: 'cached-products',
    CATEGORIES: 'cached-categories',
    ORDERS: 'cached-orders',
    CART: 'cart',
    WISHLIST: 'wishlist',
} as const;

export const STORES = {
    KEYVAL: 'keyval',
} as const;

interface ZenithDB extends DBSchema {
  [STORES.KEYVAL]: {
    key: string;
    value: any;
  };
}

let dbPromise: Promise<IDBPDatabase<ZenithDB>> | null = null;

const initDb = (): Promise<IDBPDatabase<ZenithDB>> => {
  if (!dbPromise) {
    dbPromise = openDB<ZenithDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (!db.objectStoreNames.contains(STORES.KEYVAL)) {
          db.createObjectStore(STORES.KEYVAL);
        }
      },
    });
  }
  return dbPromise;
};

export async function get<T>(key: string): Promise<T | undefined> {
  const db = await initDb();
  return db.get(STORES.KEYVAL, key);
}

export async function set(key: string, val: any): Promise<IDBValidKey> {
  const db = await initDb();
  return db.put(STORES.KEYVAL, val, key);
}

export async function del(key: string): Promise<void> {
  const db = await initDb();
  return db.delete(STORES.KEYVAL, key);
}

export async function clear(): Promise<void> {
  const db = await initDb();
  return db.clear(STORES.KEYVAL);
}