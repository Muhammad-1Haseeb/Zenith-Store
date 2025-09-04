import { Order } from '../types';

export const formatCurrency = (amount: number | null | undefined, currency = 'USD'): string => {
    if (amount == null) {
      return '—';
    }
    // A robust way to format currency using the browser's internationalization API.
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    });
    
    return formatter.format(amount);
};

export const getOrderStatusStyles = (status: Order['status']) => {
    switch (status) {
        case 'Pending':
            return { text: 'Pending', className: 'bg-yellow-100 text-yellow-800' };
        case 'Dispatched':
            return { text: 'Dispatched', className: 'bg-blue-100 text-blue-800' };
        case 'Completed':
            return { text: 'Completed', className: 'bg-green-100 text-green-800' };
        case 'Cancelled':
            return { text: 'Cancelled', className: 'bg-red-100 text-red-800' };
        default:
            return { text: 'Unknown', className: 'bg-gray-100 text-gray-800' };
    }
};

/**
 * Safely parses a date from an Order object.
 * It intelligently checks for `createdAt` to be robust against
 * different data shapes from API calls vs. real-time events.
 * @param order The order object to parse the date from.
 * @returns A valid Date object or null if the input is invalid.
 */
export const parseDate = (order: Order | undefined | null): Date | null => {
    if (!order) return null;
    
    const dateInput = order.createdAt;

    if (!dateInput) return null;
    
    const date = new Date(dateInput);
    
    // Check if the created date is valid
    if (isNaN(date.getTime())) {
        return null;
    }
    
    return date;
};
