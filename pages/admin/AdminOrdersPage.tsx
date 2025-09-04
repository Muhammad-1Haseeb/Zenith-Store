import React, { useState, useMemo, useEffect } from 'react';
import { useOrdersState, useGeneralState, useAppDispatch } from '../../contexts/AppContext';
import { Order, OrderItem } from '../../types';
import toast from 'react-hot-toast';
import { ChevronDown, ChevronUp, CreditCard, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getOrderStatusStyles, formatCurrency, parseDate } from '../../utils/helpers';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

const AdminOrdersPage: React.FC = () => {
    const { orders } = useOrdersState();
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
    const [managingOrder, setManagingOrder] = useState<Order | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<Order['status'] | 'All'>('All');
    const ITEMS_PER_PAGE = 10;
    
    const statusOptions: (Order['status'] | 'All')[] = ['All', 'Pending', 'Dispatched', 'Completed', 'Cancelled'];
    
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter]);

    const filteredAndSortedOrders = useMemo(() => {
        let filtered = [...orders];

        if (statusFilter !== 'All') {
            filtered = filtered.filter(order => order.status === statusFilter);
        }

        if (searchTerm) {
            const lowercasedSearchTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(order =>
                order.id.toLowerCase().includes(lowercasedSearchTerm) ||
                order.customerName.toLowerCase().includes(lowercasedSearchTerm)
            );
        }

        return filtered.sort((a, b) => {
            const dateA = parseDate(a);
            const dateB = parseDate(b);
            if (!dateA) return 1;
            if (!dateB) return -1;
            return dateB.getTime() - dateA.getTime();
        });
    }, [orders, statusFilter, searchTerm]);

    const totalPages = Math.ceil(filteredAndSortedOrders.length / ITEMS_PER_PAGE);
    const paginatedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredAndSortedOrders.slice(startIndex, endIndex);
    }, [filteredAndSortedOrders, currentPage]);


    const toggleExpand = (orderId: string) => {
        setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
    };

    const MotionDiv = motion.div as any;

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-3xl font-bold tracking-tight mb-6">Orders ({filteredAndSortedOrders.length})</h1>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
                 <input 
                    type="text"
                    placeholder="Search by Order ID or Name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:max-w-xs px-4 py-2 border rounded-md"
                />
                <div className="flex items-center gap-2 flex-wrap">
                    {statusOptions.map(status => (
                        <Button
                            key={status}
                            variant={statusFilter === status ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={() => setStatusFilter(status)}
                            className="text-xs"
                        >
                            {status}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="flex-grow flex flex-col overflow-hidden border bg-white rounded-lg shadow-sm">
                <div className="flex-1 overflow-auto p-2 space-y-2">
                    {paginatedOrders.length === 0 && <p className="text-center text-gray-500 py-8">No matching orders found.</p>}
                    {paginatedOrders.map(order => {
                        const statusStyle = getOrderStatusStyles(order.status);
                        
                        const createdAtDate = parseDate(order);
                        const displayDate = createdAtDate 
                            ? createdAtDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                            : 'N/A';
                        
                        return (
                            <div key={order.id} className="border rounded-lg">
                                <div className="flex items-center p-4 text-left cursor-pointer" onClick={() => toggleExpand(order.id)}>
                                    <div className="font-medium w-1/4 truncate pr-2">Order #{order.id}</div>
                                    <div className="text-sm text-gray-600 w-1/4 hidden md:block truncate pr-2">{order.customerName}</div>
                                    <div className="text-sm text-gray-600 w-1/4 hidden lg:block">{displayDate}</div>
                                    <div className="flex items-center gap-2 md:gap-4 w-1/4 justify-end">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusStyle.className}`}>
                                            {statusStyle.text}
                                        </span>
                                        <div className="hidden sm:block">
                                            <Button size="sm" onClick={(e) => { e.stopPropagation(); setManagingOrder(order); }}>Manage</Button>
                                        </div>
                                        <span className="p-1">
                                            {expandedOrderId === order.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </span>
                                    </div>
                                </div>
                                <AnimatePresence>
                                {expandedOrderId === order.id && (
                                    <MotionDiv
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="p-4 border-t bg-gray-50">
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <h4 className="font-semibold mb-2">Customer Details</h4>
                                                    <p className="text-sm"><strong>Name:</strong> {order.customerName}</p>
                                                    <p className="text-sm"><strong>Email:</strong> <a href={`mailto:${order.customerEmail}`} className="text-blue-600 hover:underline">{order.customerEmail}</a></p>
                                                    <p className="text-sm"><strong>Phone:</strong> <a href={`tel:${order.customerPhone}`} className="text-blue-600 hover:underline">{order.customerPhone}</a></p>
                                                    <p className="text-sm"><strong>Address:</strong> {order.customerAddress}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold mb-2">Order & Payment</h4>
                                                    <ul className="list-disc list-inside text-sm">
                                                        {Array.isArray(order.items) && order.items.map((item, i) => (
                                                            <li key={i}>{item.quantity}x {item.productName} ({item.size})</li>
                                                        ))}
                                                    </ul>
                                                     <div className="flex items-center gap-2 mt-2 pt-2 border-t">
                                                        {order.paymentMethod === 'Card' ? <CreditCard className="h-5 w-5 text-gray-600" /> : <DollarSign className="h-5 w-5 text-gray-600" />}
                                                        <div>
                                                            <p className="font-bold">Total: {formatCurrency(order.totalAmount)}</p>
                                                            <p className="text-xs text-gray-500">Paid via {order.paymentMethod}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="sm:hidden text-center mt-4">
                                                 <Button size="sm" onClick={(e) => { e.stopPropagation(); setManagingOrder(order); }}>Manage Order Status</Button>
                                            </div>
                                        </div>
                                    </MotionDiv>
                                )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </div>
                 {totalPages > 1 && (
                    <div className="flex items-center justify-between p-4 border-t mt-auto">
                        <span className="text-sm text-gray-600">
                           Showing <span className='font-medium'>{((currentPage -1) * ITEMS_PER_PAGE) + 1}</span> to <span className='font-medium'>{Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedOrders.length)}</span> of <span className='font-medium'>{filteredAndSortedOrders.length}</span> results
                        </span>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                                Previous
                            </Button>
                            <Button size="sm" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
            {managingOrder && <OrderManagerModal order={managingOrder} onClose={() => setManagingOrder(null)} />}
        </div>
    );
};

const OrderManagerModal: React.FC<{ order: Order, onClose: () => void }> = ({ order, onClose }) => {
    const { safeMode } = useGeneralState();
    const { updateOrder } = useAppDispatch();
    const [isLoading, setIsLoading] = useState(false);

    const handleUpdateStatus = async (newStatus: Order['status']) => {
        if (safeMode) {
            toast.error("Updating orders is disabled in Safe Mode.");
            return;
        }
        setIsLoading(true);
        try {
            await updateOrder(order.id, { status: newStatus });
            toast.success(`Order status updated to ${newStatus}.`);
            onClose();
        } catch (error) {
            toast.error(`Failed to update order status: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Manage Order #${order.id}`}>
            <div className="space-y-4">
                <p><strong>Customer:</strong> {order.customerName}</p>
                <p><strong>Current Status:</strong> <span className={`font-semibold ${getOrderStatusStyles(order.status).className} px-2 py-1 rounded-full text-xs`}>{order.status}</span></p>
                <p className="text-sm text-gray-600">What action would you like to take on this order?</p>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
                    {order.status === 'Pending' && <Button onClick={() => handleUpdateStatus('Dispatched')} isLoading={isLoading}>Mark as Dispatched</Button>}
                    {order.status === 'Dispatched' && <Button onClick={() => handleUpdateStatus('Completed')} isLoading={isLoading}>Mark as Completed</Button>}
                    {order.status !== 'Completed' && order.status !== 'Cancelled' && <Button onClick={() => handleUpdateStatus('Cancelled')} isLoading={isLoading} variant="danger">Cancel Order</Button>}
                </div>
            </div>
        </Modal>
    );
};

export default AdminOrdersPage;