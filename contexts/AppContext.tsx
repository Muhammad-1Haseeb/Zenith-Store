import React, { createContext, useState, useEffect, useMemo, ReactNode, useCallback, useRef, useContext } from 'react';
import { Product, Category, Order, ProductUpdate, CategoryUpdate, OrderUpdate, ProductCreationData, CategoryCreationData, OrderCreationData, OrderItem, Database } from '../types';
import toast from 'react-hot-toast';
import * as api from '../services/api';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';
import * as idb from '../services/idbService';
import { usePageVisibility } from '../hooks/usePageVisibility';
import { parseDate } from '../utils/helpers';
// Fix: Use type-only import for RealtimeChannel to avoid module resolution errors.
import type { RealtimeChannel } from '@supabase/supabase-js';


// --- UNIFIED STATE & DISPATCH DEFINITIONS ---
interface AppState {
  loading: boolean;
  isSyncing: boolean;
  error: string | null;
  schemaWarning: string | null;
  lastSync: Date | null;
  lastFailedSync: Date | null;
  failedSyncAttempts: number;
  safeMode: boolean;
  geminiEnabled: boolean;
  geminiMode: 'Preview Only' | 'Full Access';
  products: Product[];
  categories: Category[];
  orders: Order[];
  newOrderAlert: boolean;
}

interface AppDispatch {
  setNewOrderAlert: (value: boolean) => void;
  setSafeMode: (value: boolean) => void;
  setGeminiEnabled: (value: boolean) => void;
  setGeminiMode: (value: 'Preview Only' | 'Full Access') => void;
  createProduct: (productData: ProductCreationData) => Promise<Product>;
  updateProduct: (id: string, productData: ProductUpdate) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  createCategory: (categoryData: CategoryCreationData) => Promise<Category>;
  updateCategory: (id: string, categoryData: CategoryUpdate) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  createOrder: (orderData: OrderCreationData) => Promise<Order>;
  updateOrder: (id: string, orderData: OrderUpdate) => Promise<Order>;
}

const AppContext = createContext<{ state: AppState; dispatch: AppDispatch } | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const isVisible = usePageVisibility();
  
  const [state, setState] = useState<AppState>({
    loading: true,
    isSyncing: false,
    error: null,
    schemaWarning: null,
    lastSync: null,
    lastFailedSync: null,
    failedSyncAttempts: 0,
    safeMode: false,
    geminiEnabled: true,
    geminiMode: 'Full Access',
    products: [],
    categories: [],
    orders: [],
    newOrderAlert: false,
  });

  const stateRef = useRef(state);
  stateRef.current = state;
  const publicChannelRef = useRef<RealtimeChannel | null>(null);
  const authedChannelRef = useRef<RealtimeChannel | null>(null);
  const lastMutationTimestampsRef = useRef<Record<string, number>>({});
  const syncInProgressRef = useRef(false);

  const recordMutation = (table: 'products' | 'categories' | 'orders') => {
    lastMutationTimestampsRef.current[table] = Date.now();
  };

  const syncPublicData = useCallback(async (isInitialLoad = false) => {
    const dataSources: { name: 'products' | 'categories', fetchFn: () => Promise<any> }[] = [
        { name: 'products', fetchFn: () => api.fetchAllData('products') },
        { name: 'categories', fetchFn: () => api.fetchAllData('categories') },
    ];
    
    const fetches = dataSources.map(ds => ds.fetchFn().catch(e => ({ error: e, source: ds.name })));
    const results = await Promise.allSettled(fetches);

    const newFetchedData: Partial<Pick<AppState, 'products' | 'categories'>> = {};
    const failedFetches: { name: string, reason: any }[] = [];
    
    results.forEach((result, index) => {
        const sourceName = dataSources[index].name;
        if (result.status === 'rejected') {
            failedFetches.push({ name: sourceName, reason: result.reason });
        } else if (result.value.error) {
            failedFetches.push({ name: result.value.source, reason: result.value.error });
        } else {
            const value = result.value;
            switch(sourceName) {
                case 'products':
                    newFetchedData.products = value as Product[];
                    break;
                case 'categories':
                    newFetchedData.categories = (value as Category[]).sort((a,b)=>a.name.localeCompare(b.name));
                    break;
            }
        }
    });

    // ALWAYS trust the data fetched from the server. This overwrites the cache.
    setState(s => {
        const stateUpdate: Partial<AppState> = {};
        if (newFetchedData.products) {
            stateUpdate.products = newFetchedData.products;
            idb.set(idb.CACHE_KEYS.PRODUCTS, newFetchedData.products);
        }
        if (newFetchedData.categories) {
            stateUpdate.categories = newFetchedData.categories;
            idb.set(idb.CACHE_KEYS.CATEGORIES, newFetchedData.categories);
        }
        return { ...s, ...stateUpdate };
    });

    return failedFetches;
  }, []);

  const syncAuthenticatedData = useCallback(async (isInitialLoad = false) => {
      if (!isAuthenticated) return [];
      try {
          const fetchedOrders = await api.fetchAllData('orders') as Order[];
          const sortFnOrders = (a: Order, b: Order) => (parseDate(b)?.getTime() || 0) - (parseDate(a)?.getTime() || 0);
          const newOrders = fetchedOrders.sort(sortFnOrders);

          // ALWAYS trust the data fetched from the server. This overwrites the cache.
          setState(s => {
              idb.set(idb.CACHE_KEYS.ORDERS, newOrders);
              return { ...s, orders: newOrders };
          });
          return [];
      } catch (error) {
          return [{ name: 'orders', reason: error }];
      }
  }, [isAuthenticated]);
  
  const backgroundSync = useCallback(async (isInitialLoad = false) => {
    if (syncInProgressRef.current) {
        return;
    }
    syncInProgressRef.current = true;

    // UI Logic: Show indicator for at most 10s
    setState(s => ({ ...s, isSyncing: true, error: null, schemaWarning: null }));
    const indicatorTimeout = setTimeout(() => {
        setState(s => ({ ...s, isSyncing: false }));
    }, 10000);

    try {
        const publicFails = await syncPublicData(isInitialLoad);
        const authedFails = await syncAuthenticatedData(isInitialLoad);

        const allFailedFetches = [...publicFails, ...authedFails];
        
        const schemaErrors = allFailedFetches.filter(f => f.reason?.code === '42P01');
        if (schemaErrors.length > 0) {
            const missingTables = schemaErrors.map(e => `'${e.name}'`).join(', ');
            const warningMessage = `The following database tables are missing: ${missingTables}. Some features are disabled. Please see README.md for setup instructions.`;
            setState(s => ({ ...s, schemaWarning: warningMessage }));
        }

        const otherErrors = allFailedFetches.filter(f => f.reason?.code !== '42P01');
        if (otherErrors.length > 0) {
            const errorNames = otherErrors.map(e => e.name).join(', ');
            const errorMessage = `Failed to sync tables: ${errorNames}. Displaying cached data. Check network connection.`;
            setState(s => ({ ...s, error: errorMessage }));
            toast.error(errorMessage, { id: 'sync-fail-toast', duration: 10000 });
            console.log("Supabase instance is awake and responsive, but some data failed to sync.");
        } else {
             setState(s => ({ ...s, lastSync: new Date(), failedSyncAttempts: 0, lastFailedSync: null, error: null }));
             if (allFailedFetches.length === 0) {
                 console.log("Supabase instance is awake and responsive. All data synced.");
             }
             if (!isInitialLoad && isAuthenticated) {
                toast.success("Cloud sync complete.", { id: 'sync-toast' });
             }
        }

    } catch (e) {
        const userMessage = 'Cloud sync failed. Displaying offline data.';
        console.error("AppContext: Background sync failed.", e);
        
        const failureStateUpdate = { lastFailedSync: new Date(), failedSyncAttempts: stateRef.current.failedSyncAttempts + 1 };
        
        if (isInitialLoad) {
            console.warn("Initial background sync failed silently.");
            setState(s => ({...s, ...failureStateUpdate}));
        } else {
            const hasCache = stateRef.current.products.length > 0;
            if (hasCache) {
                 toast.error(userMessage, { id: 'sync-fail-toast', duration: 6000 });
                 setState(s => ({ ...s, ...failureStateUpdate, error: userMessage }));
            } else {
                setState(s => ({ ...s, error: userMessage, ...failureStateUpdate }));
            }
        }
    } finally {
        syncInProgressRef.current = false;
        clearTimeout(indicatorTimeout);
        setState(s => ({ ...s, isSyncing: false }));
    }
  }, [isAuthenticated, syncPublicData, syncAuthenticatedData]);

  const dispatch: AppDispatch = useMemo(() => ({
    setNewOrderAlert: (value) => setState(s => ({ ...s, newOrderAlert: value })),
    setSafeMode: (value) => setState(s => ({ ...s, safeMode: value })),
    setGeminiEnabled: (value) => setState(s => ({ ...s, geminiEnabled: value })),
    setGeminiMode: (value) => setState(s => ({ ...s, geminiMode: value })),
    
    createProduct: async (productData) => {
        recordMutation('products');
        const newProduct = await api.createProduct(productData);
        setState(prev => ({ ...prev, products: [...prev.products, newProduct] }));
        return newProduct;
    },
    updateProduct: async (id, productData) => {
        recordMutation('products');
        const updatedProduct = await api.updateProduct(id, productData);
        setState(prev => ({ ...prev, products: prev.products.map(p => p.id === id ? updatedProduct : p) }));
        return updatedProduct;
    },
    deleteProduct: async (id) => {
        recordMutation('products');
        await api.deleteProduct(id);
        setState(prev => ({ ...prev, products: prev.products.filter(p => p.id !== id) }));
    },
    
    createCategory: async (categoryData) => {
        recordMutation('categories');
        const newCategory = await api.createCategory(categoryData);
        setState(prev => ({ ...prev, categories: [...prev.categories, newCategory].sort((a,b)=>a.name.localeCompare(b.name)) }));
        return newCategory;
    },
    updateCategory: async (id, categoryData) => {
        recordMutation('categories');
        const updatedCategory = await api.updateCategory(id, categoryData);
        setState(prev => ({ ...prev, categories: prev.categories.map(c => c.id === id ? updatedCategory : c).sort((a,b)=>a.name.localeCompare(b.name)) }));
        return updatedCategory;
    },
    deleteCategory: async (id) => {
        recordMutation('categories');
        await api.deleteCategory(id);
        setState(prev => ({ ...prev, categories: prev.categories.filter(c => c.id !== id) }));
    },

    createOrder: async (orderData) => {
        recordMutation('orders');
        const newOrder = await api.createOrder(orderData);
        setState(prev => {
            if (prev.orders.some(o => o.id === newOrder.id)) return prev;
            const newOrders = [newOrder, ...prev.orders].sort((a, b) => (parseDate(b)?.getTime() || 0) - (parseDate(a)?.getTime() || 0));
            if (isAuthenticated) idb.set(idb.CACHE_KEYS.ORDERS, newOrders);
            return { ...prev, orders: newOrders };
        });
        return newOrder;
    },
    updateOrder: async (id, orderData) => {
        recordMutation('orders');
        const updatedOrder = await api.updateOrder(id, orderData);
        setState(prev => {
            const newOrders = prev.orders.map(o => o.id === id ? updatedOrder : o).sort((a, b) => (parseDate(b)?.getTime() || 0) - (parseDate(a)?.getTime() || 0));
            if (isAuthenticated) idb.set(idb.CACHE_KEYS.ORDERS, newOrders);
            return { ...prev, orders: newOrders };
        });
        return updatedOrder;
    },
  }), [isAuthenticated]);
  
  const handleProductChange = useCallback((payload: any) => setState(prev => {
      let newProducts = [...prev.products];
      if (payload.eventType === 'INSERT' && !newProducts.some(p => p.id === payload.new.id)) newProducts.push(payload.new);
      else if (payload.eventType === 'UPDATE') newProducts = newProducts.map(p => p.id === payload.new.id ? payload.new : p);
      else if (payload.eventType === 'DELETE') newProducts = newProducts.filter(p => p.id !== payload.old.id);
      idb.set(idb.CACHE_KEYS.PRODUCTS, newProducts);
      return { ...prev, products: newProducts };
  }), []);

  const handleCategoryChange = useCallback((payload: any) => setState(prev => {
      const sortFn = (a: Category, b: Category) => a.name.localeCompare(b.name);
      let newCategories = [...prev.categories];
      if (payload.eventType === 'INSERT' && !newCategories.some(c => c.id === payload.new.id)) newCategories = [...newCategories, payload.new].sort(sortFn);
      else if (payload.eventType === 'UPDATE') newCategories = newCategories.map(c => c.id === payload.new.id ? payload.new : c).sort(sortFn);
      else if (payload.eventType === 'DELETE') newCategories = newCategories.filter(c => c.id !== payload.old.id);
      idb.set(idb.CACHE_KEYS.CATEGORIES, newCategories);
      return { ...prev, categories: newCategories };
  }), []);

  const handleOrderChange = useCallback((payload: any) => {
      // Trigger immediate side-effects for genuinely new orders.
      // Use the state ref for an up-to-the-moment check to prevent duplicates on reconnect.
      if (payload.eventType === 'INSERT' && !stateRef.current.orders.some(o => o.id === payload.new.id)) {
          document.title = "🛒 New Order!";
          new Audio('https://www.myinstants.com/media/sounds/cash-register-sound-effect.mp3').play().catch(e => console.warn("New order sound effect was blocked.", e));
          toast.success(`💰 New order #${payload.new.id.slice(-6)} placed!`, { duration: 5000 });
      }

      // Update the state for ALL order changes (INSERT, UPDATE, DELETE).
      // This guarantees the UI is always in sync.
      setState(prev => {
          const sortFn = (a: Order, b: Order) => (parseDate(b)?.getTime() || 0) - (parseDate(a)?.getTime() || 0);
          let newOrders = [...prev.orders];
          let newAlert = prev.newOrderAlert;
          
          if (payload.eventType === 'INSERT') {
              if (!newOrders.some(o => o.id === payload.new.id)) {
                  newOrders = [payload.new as Order, ...prev.orders].sort(sortFn);
                  newAlert = true; // Set alert only on insert
              }
          } else if (payload.eventType === 'UPDATE') {
              newOrders = newOrders.map(o => o.id === payload.new.id ? payload.new : o).sort(sortFn);
          } else if (payload.eventType === 'DELETE') {
              newOrders = newOrders.filter(o => o.id !== payload.old.id);
          }
          
          if (isAuthenticated) {
              idb.set(idb.CACHE_KEYS.ORDERS, newOrders);
          }
          
          return { ...prev, orders: newOrders, newOrderAlert: newAlert };
      });
  }, [isAuthenticated]);

  // Effect for initial load from cache, then trigger first background sync.
  useEffect(() => {
    let isMounted = true;
    const initializeAndSyncData = async () => {
        console.log("AppContext: Initializing from cache...");
        setState(s => ({ ...s, loading: true }));
        try {
            const cachedProducts = await idb.get<Product[]>(idb.CACHE_KEYS.PRODUCTS) || [];
            const cachedCategories = await idb.get<Category[]>(idb.CACHE_KEYS.CATEGORIES) || [];
            
            if (isMounted) {
                setState(s => ({ ...s, products: cachedProducts, categories: cachedCategories }));
            }
            if (isAuthenticated && isMounted) {
                 const cachedOrders = await idb.get<Order[]>(idb.CACHE_KEYS.ORDERS) || [];
                 setState(s => ({ ...s, orders: cachedOrders }));
            }
            if (isMounted) {
                 setState(s => ({ ...s, loading: false }));
                 console.log("AppContext: Rendered UI instantly from cache.");
            }
        } catch (e) { 
          console.error("AppContext: Failed to load from cache.", e);
          if (isMounted) setState(s => ({ ...s, loading: false }));
        }
        
        if (isMounted) {
            console.log("AppContext: Triggering first background sync.");
            backgroundSync(true);
        }
    };

    initializeAndSyncData();
    return () => { isMounted = false; };
  }, [isAuthenticated, backgroundSync]); // Re-added backgroundSync dependency to satisfy linter, logic is sound.


  // Effect for intelligent re-syncing when tab becomes visible.
  useEffect(() => {
    if (isVisible) {
        // Access state via ref to avoid re-triggering the effect on state change.
        const currentState = stateRef.current;
        if (currentState.loading) return;

        const timeSinceLastSync = currentState.lastSync ? new Date().getTime() - currentState.lastSync.getTime() : Infinity;
        
        // Prevent re-sync immediately after the initial load sync.
        if (timeSinceLastSync < 10000) {
            return;
        }

        const timeSinceLastFailure = currentState.lastFailedSync ? new Date().getTime() - currentState.lastFailedSync.getTime() : Infinity;
        const backoffDelay = Math.min(15000 * Math.pow(2, currentState.failedSyncAttempts), 300000);

        if (timeSinceLastFailure < backoffDelay) {
            return;
        }
        if (timeSinceLastSync > 60000) {
            console.log("AppContext: Page is visible and data is stale, triggering background sync.");
            backgroundSync();
        }
    }
  }, [isVisible, backgroundSync]);

  // --- Real-Time Subscription Management (STABLE) ---
  useEffect(() => {
    console.log("AppContext: Subscribing to public real-time channels...");
    const publicChannel = supabase.channel('public-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, handleProductChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, handleCategoryChange)
      .subscribe((status, err) => {
          if (err) console.error("Public channel subscription error:", err);
      });
    publicChannelRef.current = publicChannel;
    return () => {
        if (publicChannelRef.current) {
            supabase.removeChannel(publicChannelRef.current).catch(console.error);
        }
    };
  }, [handleProductChange, handleCategoryChange]);

  useEffect(() => {
    if (isAuthenticated) {
        console.log("AppContext: Subscribing to authenticated channel...");
        const authedChannel = supabase.channel('authed-orders-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, handleOrderChange)
            .subscribe((status, err) => {
                if (err) console.error("Authenticated channel subscription error:", err);
            });
        authedChannelRef.current = authedChannel;
    }
    return () => {
        if (authedChannelRef.current) {
            supabase.removeChannel(authedChannelRef.current).catch(console.error);
            authedChannelRef.current = null;
        }
    };
  }, [isAuthenticated, handleOrderChange]);


  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};


// --- CUSTOM HOOKS (For easy state access) ---
const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};

export const useGeneralState = () => {
  const { state } = useAppContext();
  return {
    loading: state.loading,
    isSyncing: state.isSyncing,
    error: state.error,
    schemaWarning: state.schemaWarning,
    lastSync: state.lastSync,
    safeMode: state.safeMode,
    geminiEnabled: state.geminiEnabled,
    geminiMode: state.geminiMode
  };
};

export const useProducts = () => {
  const { state } = useAppContext();
  return { products: state.products };
};

export const useCategories = () => {
  const { state } = useAppContext();
  return { categories: state.categories };
};

export const useOrdersState = () => {
  const { state } = useAppContext();
  return { orders: state.orders, newOrderAlert: state.newOrderAlert };
};

export const useAppDispatch = () => {
  const { dispatch } = useAppContext();
  return dispatch;
};
