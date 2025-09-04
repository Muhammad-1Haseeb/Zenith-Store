





import React, { useState } from 'react';
// @ts-ignore
import { Outlet, useNavigate, Link } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import { Menu, Bell, WifiOff, AlertTriangle } from 'lucide-react';
import { useGeneralState, useOrdersState, useAppDispatch } from '../../contexts/AppContext';
import { STORE_CONFIG } from '../../config';

const AdminLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { error, schemaWarning } = useGeneralState();
    const { newOrderAlert } = useOrdersState();
    const { setNewOrderAlert } = useAppDispatch();
    const navigate = useNavigate();
    
    const handleBellClick = () => {
        setNewOrderAlert(false);
        navigate('/admin/orders');
    }

    return (
        <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
            {/* Desktop Sidebar */}
            <div className="hidden border-r bg-white md:block">
                <AdminSidebar />
            </div>

            {/* Mobile Sidebar (Drawer) */}
            <div 
                className={`fixed inset-0 z-50 bg-black/60 transition-opacity md:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsSidebarOpen(false)}
            >
                <div 
                    className={`fixed left-0 top-0 h-full w-[280px] bg-white transform transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
                    onClick={e => e.stopPropagation()}
                >
                    <AdminSidebar />
                </div>
            </div>

            <div className="flex flex-col">
                {/* Mobile Header */}
                <header className="flex h-14 items-center gap-4 border-b bg-white px-4 md:hidden">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 -ml-2 rounded-md text-gray-600"
                        aria-label="Open sidebar"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <div className="flex-1">
                         <Link to="/admin/dashboard" className="flex items-center gap-2 font-semibold text-lg">
                            <div dangerouslySetInnerHTML={{ __html: STORE_CONFIG.logoSvg.replace('w-6 h-6', 'w-5 h-5') }} />
                            {STORE_CONFIG.name}
                        </Link>
                    </div>
                    <button onClick={handleBellClick} className="relative h-8 w-8 flex items-center justify-center">
                        <Bell className="h-5 w-5" />
                        {newOrderAlert && <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
                    </button>
                </header>

                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-gray-50/50">
                    {schemaWarning && (
                        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold">Configuration Warning</h3>
                                <p className="text-sm">{schemaWarning}</p>
                            </div>
                        </div>
                    )}
                    {error && !schemaWarning && ( 
                        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg flex items-start gap-3">
                            <WifiOff className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold">Cloud Connection Error</h3>
                                <p className="text-sm">{error}</p>
                            </div>
                        </div>
                    )}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;