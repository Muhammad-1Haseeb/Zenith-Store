



import React from 'react';
// @ts-ignore
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useProducts } from '../contexts/AppContext';
import { Trash2, ShoppingCart, HeartCrack } from 'lucide-react';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const WishlistPage: React.FC = () => {
    const { wishlist, removeFromWishlist, moveFromWishlistToCart } = useCart();
    const { products } = useProducts();
    const navigate = useNavigate();

    const handleMoveToCart = (itemId: string) => {
        const wishlistItem = wishlist.find(i => i.productId === itemId);
        const product = products.find(p => p.id === itemId);
        if (wishlistItem && product) {
            const sizeToMove = product.sizes.length > 0 ? product.sizes[0] : 'One Size';
            moveFromWishlistToCart(wishlistItem, sizeToMove);
        }
    };
    
    const MotionDiv = motion.div as any;

    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <h1 className="text-3xl font-extrabold tracking-tight mb-8">My Wishlist</h1>
            {wishlist.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <HeartCrack className="mx-auto h-12 w-12 text-gray-400" />
                    <h2 className="mt-4 text-xl font-semibold">Your wishlist is empty</h2>
                    <p className="text-gray-500 mt-2">Looks like you haven't added any favorites yet.</p>
                    <Button onClick={() => navigate('/products')} className="mt-6">Browse Products</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <AnimatePresence>
                    {wishlist.map(item => (
                        <MotionDiv 
                            key={item.productId} 
                            layout
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                            className="group relative border rounded-lg overflow-hidden bg-white"
                        >
                            <Link to={`/product/${item.productId}`}>
                                <img src={item.image} alt={item.productName} className="h-64 w-full object-cover" />
                            </Link>
                            <div className="p-4">
                                <h3 className="font-semibold text-gray-900 truncate">{item.productName}</h3>
                                <p className="text-gray-700 font-bold mt-1">{formatCurrency(item.price)}</p>
                            </div>
                            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleMoveToCart(item.productId)} className="p-2 rounded-full bg-white/80 hover:bg-white text-gray-600">
                                    <ShoppingCart size={18} />
                                </button>
                                <button onClick={() => removeFromWishlist(item.productId)} className="p-2 rounded-full bg-white/80 hover:bg-white text-red-500">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </MotionDiv>
                    ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default WishlistPage;