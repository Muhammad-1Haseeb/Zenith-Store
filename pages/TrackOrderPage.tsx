import React, { useState, useEffect } from 'react';
// @ts-ignore
import { useLocation } from 'react-router-dom';
import { useOrdersState, useAppDispatch } from '../contexts/AppContext';
import { Order, OrderItem } from '../types';
import Button from '../components/Button';
import toast from 'react-hot-toast';
import { Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { getOrderStatusStyles, formatCurrency, parseDate } from '../utils/helpers';


const StatusStep: React.FC<{ icon: React.ReactNode, label: string, isActive: boolean, isFirst?: boolean, isLast?: boolean }> = ({ icon, label, isActive, isFirst, isLast }) => {
    return (
        <div className="relative flex-1 flex flex-col items-center">
            {!isFirst && <div className={`absolute top-4 right-1/2 w-1/2 h-1 ${isActive ? 'bg-green-600' : 'bg-gray-300'}`}></div>}
            {!isLast && <div className={`absolute top-4 left-1/2 w-1/2 h-1 ${isActive ? 'bg-green-600' : 'bg-gray-300'}`}></div>}
            <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${isActive ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                {icon}
            </div>
            <p className={`mt-2 text-xs text-center font-semibold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{label}</p>
        </div>
    );
};


const TrackOrderPage: React.FC = () => {
    const { orders } = useOrdersState();
    const { updateOrder } = useAppDispatch();
    const [orderIdInput, setOrderIdInput] = useState('');
    const [trackedOrder, setTrackedOrder] = useState<Order | null | undefined>(undefined);
    const location = useLocation();

    useEffect(() => {
        // Automatically track order if linked from confirmation page
        const stateOrderId = location.state?.orderId;
        if (stateOrderId) {
            setOrderIdInput(stateOrderId);
            const foundOrder = orders.find(o => o.id === stateOrderId);
            setTrackedOrder(foundOrder || null);
        }
    }, [location.state, orders]);

    const handleTrackOrder = (e: React.FormEvent) => {
        e.preventDefault();
        const normalizedInput = orderIdInput.trim();
        if (!normalizedInput) {
            setTrackedOrder(null);
            return;
        }
        const foundOrder = orders.find(o => o.id === normalizedInput);
        setTrackedOrder(foundOrder || null);
    };
    
    const handleConfirmReceipt = async () => {
        if (!trackedOrder) return;
        const promise = updateOrder(trackedOrder.id, { status: 'Completed' });
        toast.promise(promise, {
            loading: 'Confirming receipt...',
            success: 'Thank you! Your order is now marked as complete.',
            error: 'Could not confirm receipt. Please try again.',
        });
        // Optimistically update UI
        setTrackedOrder(prev => prev ? { ...prev, status: 'Completed' } : null);
    };

    const statusIndex = trackedOrder ? ['Pending', 'Dispatched', 'Completed'].indexOf(trackedOrder.status) : -1;

    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <div className="max-w-2xl mx-auto text-center">
                <h1 className="text-3xl font-extrabold tracking-tight">Track Your Order</h1>
                <p className="mt-2 text-lg text-gray-500">Enter your Order ID to see its status.</p>
                <form onSubmit={handleTrackOrder} className="mt-6 flex max-w-md mx-auto">
                    <input
                        type="text"
                        value={orderIdInput}
                        onChange={(e) => setOrderIdInput(e.target.value)}
                        placeholder="e.g., ZN-123456"
                        className="w-full px-4 py-2 border border-r-0 border-gray-300 rounded-l-md focus:ring-2 focus:ring-gray-300 focus:outline-none"
                    />
                    <Button type="submit" className="rounded-l-none px-6">Track</Button>
                </form>
            </div>

            {trackedOrder === undefined && (
                <div className="mt-12 text-center text-gray-500">
                    <p>Enter your order ID above to get started.</p>
                </div>
            )}
            
            {trackedOrder === null && orderIdInput && (
                <div className="mt-12 text-center text-red-500 bg-red-50 p-6 rounded-lg max-w-2xl mx-auto">
                    <h2 className="font-semibold">Order Not Found</h2>
                    <p>Please check your Order ID and try again.</p>
                </div>
            )}

            {trackedOrder && (
                <div className="mt-12 max-w-3xl mx-auto bg-white border rounded-lg p-8">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold">Order Details</h2>
                            <p className="text-gray-500">Order ID: #{trackedOrder.id}</p>
                        </div>
                        <span className={`px-3 py-1.5 text-sm font-bold rounded-full ${getOrderStatusStyles(trackedOrder.status).className}`}>
                            {trackedOrder.status}
                        </span>
                    </div>

                    <div className="my-10">
                        {trackedOrder.status === 'Cancelled' ? (
                            <div className="flex flex-col items-center text-center text-red-600">
                                <XCircle className="h-16 w-16"/>
                                <p className="mt-4 font-semibold text-xl">This order has been cancelled.</p>
                                <p className="text-gray-600">If you have any questions, please contact support.</p>
                            </div>
                        ) : (
                            <div className="flex justify-center">
                               <StatusStep icon={<Package size={16}/>} label="Pending" isActive={statusIndex >= 0} isFirst />
                               <StatusStep icon={<Truck size={16}/>} label="Dispatched" isActive={statusIndex >= 1} />
                               <StatusStep icon={<CheckCircle size={16}/>} label="Completed" isActive={statusIndex >= 2} isLast />
                            </div>
                        )}
                    </div>
                    
                    {trackedOrder.status === 'Dispatched' && (
                        <div className="text-center bg-gray-100 p-6 rounded-lg">
                            <h3 className="font-semibold">Have you received your order?</h3>
                            <p className="text-sm text-gray-600 my-2">Please confirm receipt to complete your order process.</p>
                            <Button onClick={handleConfirmReceipt}>Yes, I've Received It</Button>
                        </div>
                    )}

                    <div className="border-t pt-6 mt-8">
                        <h3 className="font-semibold">Items</h3>
                        <div className="space-y-4 mt-4">
                            {trackedOrder.items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium">{item.productName}</p>
                                        <p className="text-sm text-gray-500">Qty: {item.quantity} | Size: {item.size}</p>
                                    </div>
                                    <p>{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t">
                            <span>Total</span>
                            <span>{formatCurrency(trackedOrder.totalAmount)}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrackOrderPage;