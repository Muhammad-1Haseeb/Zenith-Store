import React from 'react';
import { X, Zap, Cloud, Clock } from 'lucide-react';
import { useKonamiCode } from '../hooks/useKonamiCode';
import { useProducts, useOrdersState, useCategories, useGeneralState } from '../contexts/AppContext';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

const DevModePanel: React.FC = () => {
    const { isDevModeActive, setDevModeActive } = useKonamiCode();
    const { products } = useProducts();
    const { orders } = useOrdersState();
    const { categories } = useCategories();
    const { error, isSyncing, lastSync } = useGeneralState();
    const { isAuthenticated } = useAuth();
    const isConfigured = isSupabaseConfigured();

    if (!isDevModeActive) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50 w-96 max-h-[80vh] bg-white border border-purple-500 rounded-lg shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-3 border-b border-purple-200 bg-purple-50">
                <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-purple-600" />
                    <h3 className="font-bold text-purple-800">Developer Mode</h3>
                </div>
                <button onClick={() => setDevModeActive(false)} className="p-1 rounded-full hover:bg-purple-200">
                    <X className="h-5 w-5 text-purple-600" />
                </button>
            </div>
            <div className="p-4 overflow-y-auto">
                <div className="space-y-4">
                     <div>
                        <h4 className="font-semibold text-sm">App Version</h4>
                        <p className="text-xs text-gray-500">5.2.0 "The Resilient Fortress"</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-sm flex items-center gap-2"><Cloud className="h-4 w-4" /> Cloud Status</h4>
                         <p className={`text-xs font-medium ${error ? 'text-red-600' : isSyncing ? 'text-blue-600' : 'text-green-600'}`}>
                            {error ? `Connection Error` : isSyncing ? 'Syncing...' : 'Connected & Idle'}
                        </p>
                         {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                        <ul className="text-xs text-gray-500 list-disc list-inside mt-1">
                            <li>Products: {products.length}</li>
                            <li>Categories: {categories.length}</li>
                            <li>Orders: {orders.length}</li>
                        </ul>
                         <p className="text-xs text-gray-400 mt-2">All data is cached locally for resilience and offline access{isAuthenticated ? '' : ' (orders are only fetched for admins)'}.</p>
                         <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                            <Clock size={12}/>
                            Last successful sync: {lastSync ? lastSync.toLocaleTimeString() : 'N/A'}
                         </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DevModePanel;