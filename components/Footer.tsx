


import React, { useState } from 'react';
// @ts-ignore
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin } from 'lucide-react';
import ForHireModal from './ForHireModal';
import { STORE_CONFIG } from '../config';

const Footer: React.FC = () => {
    
    const [isHireModalOpen, setIsHireModalOpen] = useState(false);

    return (
        <footer className="bg-white border-t border-gray-200">
            <ForHireModal isOpen={isHireModalOpen} onClose={() => setIsHireModalOpen(false)} />
            <div className="container mx-auto px-4 md:px-6 py-12">
                <div className="grid gap-8 lg:grid-cols-4">
                    <div className="space-y-4 lg:col-span-1">
                        <Link to="/" className="flex items-center gap-2">
                             <div dangerouslySetInnerHTML={{ __html: STORE_CONFIG.logoSvg }} />
                            <span className="text-xl font-bold tracking-tighter">{STORE_CONFIG.name}</span>
                        </Link>
                        <p className="text-sm text-gray-500">Every feature bows before the throne.</p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-gray-500"><Github size={20} /></a>
                            <a href="#" className="text-gray-400 hover:text-gray-500"><Twitter size={20} /></a>
                            <a href="#" className="text-gray-400 hover:text-gray-500"><Linkedin size={20} /></a>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8 lg:col-span-3">
                        <div>
                            <h3 className="font-semibold text-gray-900">Shop</h3>
                            <ul className="mt-4 space-y-2">
                                <li><Link to="/products" className="text-sm text-gray-500 hover:text-gray-900">All Products</Link></li>
                                <li><a href="#" className="text-sm text-gray-500 hover:text-gray-900">New Arrivals</a></li>
                                <li><a href="#" className="text-sm text-gray-500 hover:text-gray-900">Best Sellers</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Customer Service</h3>
                            <ul className="mt-4 space-y-2">
                                <li><Link to="/track-order" className="text-sm text-gray-500 hover:text-gray-900">Track Order</Link></li>
                                <li><a href="#" className="text-sm text-gray-500 hover:text-gray-900">Contact Us</a></li>
                                <li><a href="#" className="text-sm text-gray-500 hover:text-gray-900">FAQs</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Stay Connected</h3>
                            <p className="mt-4 text-sm text-gray-500">Join our newsletter for updates.</p>
                            <form className="mt-2 flex">
                                <input type="email" placeholder="Your email" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:ring-2 focus:ring-gray-300 focus:outline-none"/>
                                <button type="submit" className="px-4 py-2 bg-gray-900 text-white text-sm font-semibold rounded-r-md hover:bg-gray-700">Subscribe</button>
                            </form>
                        </div>
                    </div>
                </div>
                <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
                    <div className="flex justify-center items-center gap-4 sm:gap-6 mb-4 flex-wrap">
                        <button onClick={() => setIsHireModalOpen(true)} className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                           ✨ Built by Haseeb - For Hire
                        </button>
                        <span className="text-gray-300 hidden sm:inline">|</span>
                        <Link to="/admin/login" className="text-sm text-gray-500 hover:text-gray-900">Admin Login</Link>
                    </div>
                    <p>&copy; {new Date().getFullYear()} The {STORE_CONFIG.name}. Built for Haseeb.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;