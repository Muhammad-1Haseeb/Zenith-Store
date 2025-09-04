

import React, { useContext, useState } from 'react';
// @ts-ignore
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Search } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useGeneralState } from '../contexts/AppContext';
import { STORE_CONFIG } from '../config';

const Header: React.FC = () => {
    const { cart, wishlist } = useCart();
    const { isSyncing } = useGeneralState();
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
        `text-sm font-medium transition-colors hover:text-gray-900 ${isActive ? 'text-gray-900' : 'text-gray-500'}`;
        
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
            setSearchTerm('');
        }
    };

    return (
        <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                <Link to="/" className="flex items-center gap-2">
                    <div className="relative" dangerouslySetInnerHTML={{ __html: STORE_CONFIG.logoSvg }}>
                    </div>
                     {isSyncing && (
                        <span className="absolute -top-1 -left-4 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
                        </span>
                    )}
                    <span className="text-xl font-bold tracking-tighter">{STORE_CONFIG.name}</span>
                </Link>
                <nav className="hidden md:flex items-center gap-6">
                    <NavLink to="/" className={navLinkClasses} end>Home</NavLink>
                    <NavLink to="/products" className={navLinkClasses}>All Products</NavLink>
                    <NavLink to="/track-order" className={navLinkClasses}>Track Order</NavLink>
                </nav>
                <div className="flex items-center gap-4">
                    <form onSubmit={handleSearch} className="relative hidden sm:block">
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 text-sm border rounded-md focus:ring-2 focus:ring-gray-300 focus:outline-none w-40 md:w-auto"
                        />
                         <button type="submit" aria-label="Search" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400">
                           <Search className="h-full w-full"/>
                         </button>
                    </form>
                    <Link to="/wishlist" aria-label="View Wishlist" className="relative p-2 rounded-full hover:bg-gray-100">
                        <Heart className={`transition-colors ${wishlist.length > 0 ? 'text-red-500 fill-current' : ''}`} size={20} />
                    </Link>
                    <Link to="/cart" aria-label="View Cart" className="relative p-2 rounded-full hover:bg-gray-100">
                        <ShoppingCart size={20} />
                        {cart.length > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-xs text-white">{cart.reduce((acc, item) => acc + item.quantity, 0)}</span>
                        )}
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default Header;