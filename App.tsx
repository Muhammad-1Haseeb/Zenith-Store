
import React from 'react';
// @ts-ignore
import { Route, Routes, Navigate, Outlet, HashRouter } from 'react-router-dom';
import { AppProvider, useGeneralState } from './contexts/AppContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WifiOff } from 'lucide-react';

import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import Footer from './components/Footer';
import DevModePanel from './components/DevModePanel';
import ScrollToTop from './components/ScrollToTop';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import TrackOrderPage from './pages/TrackOrderPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminMarketingPage from './pages/admin/AdminMarketingPage';
import AdminLeadFinderPage from './pages/admin/AdminLeadFinderPage';
import AdminLogisticsPage from './pages/admin/AdminLogisticsPage';

const App: React.FC = () => {
    return (
        <ErrorBoundary>
            
                <CartProvider>
                    <AuthProvider>
                        <AppProvider>
                            <HashRouter>
                                <ScrollToTop />
                                <MainApp />
                            </HashRouter>
                        </AppProvider>
                    </AuthProvider>
                </CartProvider>
            
        </ErrorBoundary>
    );
};

const ProtectedRoute: React.FC = () => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace />;
    }
    return <AdminLayout />;
};

const MainLayout: React.FC = () => {
    const { error } = useGeneralState();

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
            <Header />
            <main className="flex-grow">
                {error ? (
                    <div className="flex items-center justify-center h-full p-4">
                        <div className="container mx-auto max-w-2xl bg-red-50 border border-red-200 text-red-800 p-8 rounded-lg text-center shadow-lg">
                            <WifiOff className="mx-auto h-12 w-12 text-red-500" />
                            <h2 className="mt-4 text-2xl font-bold">Cloud Connection Error</h2>
                            <p className="mt-2 text-md">{error}</p>
                        </div>
                    </div>
                ) : (
                    <Outlet />
                )}
            </main>
            <Footer />
            <DevModePanel />
        </div>
    );
};


const MainApp: React.FC = () => {
    return (
        <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            
            <Route path="/admin" element={<ProtectedRoute />}>
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="marketing" element={<AdminMarketingPage />} />
                <Route path="lead-finder" element={<AdminLeadFinderPage />} />
                <Route path="logistics" element={<AdminLogisticsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route index element={<Navigate to="dashboard" replace />} />
            </Route>
            
            <Route path="/" element={<MainLayout />}>
                <Route index element={<HomePage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="product/:id" element={<ProductDetailPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="wishlist" element={<WishlistPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="confirmation" element={<OrderConfirmationPage />} />
                <Route path="track-order" element={<TrackOrderPage />} />
            </Route>
        </Routes>
    );
};

export default App;
