



import React from 'react';
// @ts-ignore
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import Button from '../components/Button';

const OrderConfirmationPage: React.FC = () => {
    const location = useLocation();
    const orderId = location.state?.orderId;

    if (!orderId) {
        return (
            <div className="container mx-auto text-center py-20">
                <h1 className="text-2xl font-bold">Something went wrong.</h1>
                <p className="text-gray-500 mt-2">We couldn't find your order confirmation details.</p>
                <Link to="/"><Button className="mt-4">Go to Homepage</Button></Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto text-center py-20">
            <CheckCircle className="mx-auto h-24 w-24 text-green-500" />
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Thank you for your order!</h1>
            <p className="mt-2 text-lg text-gray-600">Your order has been placed successfully.</p>
            <div className="mt-6 bg-gray-100 inline-block p-4 rounded-lg border">
                <p className="text-sm text-gray-500">Your Order ID is:</p>
                <p className="text-2xl font-bold tracking-widest">{orderId}</p>
            </div>
            <p className="mt-4 text-gray-600">You can track the status of your order on the track order page.</p>
            <div className="mt-8 flex justify-center gap-4">
                <Link to="/track-order" state={{ orderId: orderId }}><Button>Track Your Order</Button></Link>
                <Link to="/products"><Button variant="secondary">Continue Shopping</Button></Link>
            </div>
        </div>
    );
};

export default OrderConfirmationPage;