



import React from 'react';
// @ts-ignore
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';

const CartPage: React.FC = () => {
    const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
    const navigate = useNavigate();

    const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const MotionDiv = motion.div as any;

    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <h1 className="text-3xl font-extrabold tracking-tight mb-8">Shopping Cart</h1>
            {cart.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                    <h2 className="mt-4 text-xl font-semibold">Your cart is empty</h2>
                    <p className="text-gray-500 mt-2">Find something special to add to it.</p>
                    <Button onClick={() => navigate('/products')} className="mt-6">Continue Shopping</Button>
                </div>
            ) : (
                <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2">
                        <MotionDiv layout className="space-y-4">
                            <AnimatePresence>
                                {cart.map(item => (
                                    <MotionDiv 
                                        key={`${item.productId}-${item.size}`} 
                                        layout
                                        initial={{ opacity: 0, y: 50, scale: 0.3 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                                        className="flex items-center gap-4 p-4 border rounded-lg bg-white"
                                    >
                                        <img src={item.image} alt={item.productName} className="w-24 h-24 object-cover rounded-md" />
                                        <div className="flex-grow">
                                            <Link to={`/product/${item.productId}`} className="font-semibold hover:underline">{item.productName}</Link>
                                            <p className="text-sm text-gray-500">Size: {item.size}</p>
                                            <p className="text-sm text-gray-500">Price: {formatCurrency(item.price)}</p>
                                        </div>
                                        <div className="flex items-center gap-2 border rounded-md">
                                            <button onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)} className="p-2 text-gray-600 hover:text-gray-900"><Minus size={16} /></button>
                                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)} className="p-2 text-gray-600 hover:text-gray-900"><Plus size={16} /></button>
                                        </div>
                                        <p className="font-semibold w-24 text-right">{formatCurrency(item.price * item.quantity)}</p>
                                        <button onClick={() => removeFromCart(item.productId, item.size)} className="p-2 text-gray-500 hover:text-red-600"><Trash2 size={20} /></button>
                                    </MotionDiv>
                                ))}
                            </AnimatePresence>
                        </MotionDiv>
                    </div>
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 p-6 bg-white border rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span>{formatCurrency(totalAmount)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Shipping</span>
                                    <span>Free</span>
                                </div>
                                <div className="border-t my-2"></div>
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span>{formatCurrency(totalAmount)}</span>
                                </div>
                            </div>
                            <Button onClick={() => navigate('/checkout')} size="lg" className="w-full mt-6">
                                Proceed to Checkout
                            </Button>
                            <button onClick={clearCart} className="w-full mt-2 text-sm text-red-600 hover:underline">
                                Clear Cart
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPage;