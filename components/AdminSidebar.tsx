

import React from 'react';
// @ts-ignore
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Bell, User, Tag, Megaphone, Users, Map } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useOrdersState, useAppDispatch, useGeneralState } from '../contexts/AppContext';
import toast from 'react-hot-toast';
import Button from './Button';
import { STORE_CONFIG } from '../config';

const AdminSidebar: React.FC = () => {
  const { logout, user } = useAuth();
  const { newOrderAlert } = useOrdersState();
  const { isSyncing } = useGeneralState();
  const { setNewOrderAlert } = useAppDispatch();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const promise = logout();
    
    toast.promise(promise, {
        loading: 'Logging out...',
        success: 'Logged out successfully.',
        error: 'Logout failed. Please try again.'
    });

    try {
        await promise;
    } catch (error) {
        console.error("Logout error:", error);
    } finally {
        setIsLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-gray-100 ${isActive ? 'bg-gray-100 text-gray-900 font-semibold' : 'text-gray-500'}`;

  const handleBellClick = () => {
    setNewOrderAlert(false);
    navigate('/admin/orders');
  }

  return (
    <div className="border-r bg-white h-full">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-6">
          <Link to="/admin/dashboard" className="flex items-center gap-2 font-semibold">
            <div className="relative" dangerouslySetInnerHTML={{ __html: STORE_CONFIG.logoSvg }}>
            </div>
             {isSyncing && (
                <span className="absolute -top-1 -left-4 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
                </span>
            )}
            <span className="">{STORE_CONFIG.name} Admin</span>
          </Link>
          <button onClick={handleBellClick} className="relative ml-auto h-8 w-8" aria-label="View notifications">
            <Bell className="h-5 w-5" />
            {newOrderAlert && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
          </button>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-4 text-sm font-medium">
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink to="/admin/products" className={navLinkClass}>
              <Package className="h-4 w-4" />
              Products
            </NavLink>
             <NavLink to="/admin/categories" className={navLinkClass}>
                <Tag className="h-4 w-4" />
                Categories
            </NavLink>
            <NavLink to="/admin/orders" className={navLinkClass}>
              <ShoppingCart className="h-4 w-4" />
              Orders
            </NavLink>
            <NavLink to="/admin/marketing" className={navLinkClass}>
                <Megaphone className="h-4 w-4" />
                Marketing
            </NavLink>
            <NavLink to="/admin/lead-finder" className={navLinkClass}>
                <Users className="h-4 w-4" />
                Lead Finder
            </NavLink>
            <NavLink to="/admin/logistics" className={navLinkClass}>
                <Map className="h-4 w-4" />
                Logistics
            </NavLink>
            <NavLink to="/admin/settings" className={navLinkClass}>
              <Settings className="h-4 w-4" />
              Settings
            </NavLink>
          </nav>
        </div>
        <div className="mt-auto p-4 border-t">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="h-6 w-6 text-gray-600" />
                </div>
                <div>
                    <p className="font-semibold text-gray-900 truncate">{user?.email?.split('@')[0] || 'Admin'}</p>
                    <p className="text-xs text-gray-500">Authenticated</p>
                </div>
                <Button onClick={handleLogout} isLoading={isLoggingOut} variant="ghost" size="sm" className="ml-auto p-2" aria-label="Logout">
                    <LogOut className="h-5 w-5" />
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;