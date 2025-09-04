import React, { useState } from 'react';
// @ts-ignore
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useGeneralState, useAppDispatch } from '../contexts/AppContext';
import Button from '../components/Button';
import toast from 'react-hot-toast';
import { OrderItem, OrderCreationData } from '../types';
import { formatCurrency } from '../utils/helpers';

const CheckoutPage: React.FC = () => {
    const { cart, clearCart } = useCart();
    const { safeMode } = useGeneralState();
    const { createOrder } = useAppDispatch();
    const navigate = useNavigate();
    
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    
    const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const isShippingFormValid = customerName && customerEmail && customerAddress && customerPhone;

    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isShippingFormValid) {
            toast.error("Please fill in all shipping details before placing an order.");
            return;
        }
        if (safeMode) {
            toast.error("Placing orders is disabled in Safe Mode.");
            return;
        }
        if (cart.length === 0) {
            toast.error("Your cart is empty.");
            return;
        }

        setIsPlacingOrder(true);

        const orderItems: OrderItem[] = cart.map(item => ({
            productId: item.productId,
            productName: item.productName,
            price: item.price,
            quantity: item.quantity,
            size: item.size
        }));

        try {
            const newOrderData: OrderCreationData = {
                customerName,
                customerEmail,
                customerAddress,
                customerPhone,
                items: orderItems,
                totalAmount,
                paymentMethod: 'Cash on Delivery',
            };
            const createdOrder = await createOrder(newOrderData);
            toast.success('Order placed successfully!');
            clearCart();
            navigate('/confirmation', { state: { orderId: createdOrder.id } });
        } catch (error) {
            let errorMessage = 'Failed to place order. Please try again.';
            if (error instanceof Error && (error.name === 'TimeoutError' || error.message.includes('timed out'))) {
                errorMessage = 'The connection timed out. Please check your network and try again.';
            } else if (error instanceof Error) {
                errorMessage = `Failed to place order: ${error.message}`;
            }
            toast.error(errorMessage, { duration: 6000 });
            console.error(error);
        } finally {
            setIsPlacingOrder(false);
        }
    };

    if (cart.length === 0 && !isPlacingOrder) {
       return (
         <div className="container mx-auto px-4 md:px-6 py-12 text-center">
            <h1 className="text-2xl font-bold">Your cart is empty.</h1>
            <p className="text-gray-500 mt-2">There's nothing to check out.</p>
            <Button onClick={() => navigate('/products')} className="mt-4">Go Shopping</Button>
         </div>
       )
    }

    const inputClasses = "mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-gray-800 focus:border-gray-800 p-3 text-base";
    const panelClasses = "bg-white p-6 sm:p-8 rounded-lg border border-gray-200 shadow-sm";

    return (
        <div className="bg-gray-100">
            <div className="container mx-auto px-4 md:px-6 py-12">
                <form onSubmit={handlePlaceOrder} className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-start">
                    <div className={panelClasses}>
                        <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Information</h2>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                                    <input type="text" id="name" value={customerName} onChange={e => setCustomerName(e.target.value)} required className={inputClasses}/>
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                                    <input type="email" id="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} required className={inputClasses}/>
                                </div>
                                 <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                                    <input type="tel" id="phone" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} required className={inputClasses}/>
                                </div>
                                <div className="sm:col-span-2">
                                    <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
                                    <input type="text" id="address" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} required className={inputClasses} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={`${panelClasses} h-fit lg:sticky top-24`}>
                        <h2 className="text-xl font-semibold mb-6 text-gray-900">Your Order</h2>
                        <div className="space-y-4 max-h-64 overflow-y-auto pr-2 mb-6">
                            {cart.map(item => (
                                <div key={`${item.productId}-${item.size}`} className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <img src={item.image} alt={item.productName} className="w-16 h-16 object-cover rounded-md" />
                                        <div>
                                            <p className="font-semibold text-gray-800">{item.productName}</p>
                                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <p className="font-medium text-gray-800">{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="border-t border-gray-200 pt-6 space-y-2">
                             <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="text-gray-800">{formatCurrency(totalAmount)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-gray-600">Shipping</span>
                                <span className="text-gray-800">Free</span>
                            </div>
                            <div className="border-t my-2 border-gray-200"></div>
                            <div className="flex justify-between text-lg font-bold">
                                <span className="text-gray-900">Total</span>
                                <span className="text-gray-900">{formatCurrency(totalAmount)}</span>
                            </div>
                        </div>
                         <Button type="submit" isLoading={isPlacingOrder} disabled={isPlacingOrder || safeMode || !isShippingFormValid} size="lg" className="w-full mt-6">
                            {safeMode ? "Placing Orders Disabled" : `Place Order (${formatCurrency(totalAmount)})`}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutPage;