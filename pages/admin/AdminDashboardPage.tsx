

import React, { useMemo } from 'react';
import { useProducts, useOrdersState, useCategories, useGeneralState } from '../../contexts/AppContext';
import { DollarSign, Package, ShoppingCart, User, Tag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { formatCurrency, parseDate } from '../../utils/helpers';
import Spinner from '../../components/Spinner';
import SalesOverTimeChart from '../../components/SalesOverTimeChart';

const AdminDashboardPage: React.FC = () => {
    const { products } = useProducts();
    const { orders } = useOrdersState();
    const { categories } = useCategories();
    const { loading: appLoading } = useGeneralState();

    const totalRevenue = useMemo(() => orders.reduce((acc, order) => acc + order.totalAmount, 0), [orders]);
    
    const recentOrders = useMemo(() => {
        return [...orders]
            .sort((a, b) => (parseDate(b)?.getTime() || 0) - (parseDate(a)?.getTime() || 0))
            .slice(0, 5);
    }, [orders]);

    const categoryRevenue = useMemo(() => (orders.flatMap(o => o.items)).reduce((acc, item) => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            const categoryName = product.category;
            acc[categoryName] = (acc[categoryName] || 0) + item.price * item.quantity;
        }
        return acc;
    }, {} as { [key: string]: number }), [orders, products]);
    
    const categoryChartData = Object.entries(categoryRevenue).map(([name, revenue]) => ({ name, revenue }));

    const paymentMethodData = useMemo(() => {
        const counts = orders.reduce((acc, order) => {
            const method = order.paymentMethod || 'Cash on Delivery';
            acc[method] = (acc[method] || 0) + order.totalAmount;
            return acc;
        }, {} as { [key: string]: number });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [orders]);
    
    const PIE_COLORS = ['#111827', '#6b7280', '#9ca3af'];

    return (
        <>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Total Revenue</h3>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        {appLoading ? <Spinner size="sm"/> : <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>}
                    </div>
                </div>
                <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Total Orders</h3>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        {appLoading ? <Spinner size="sm"/> : <div className="text-2xl font-bold">{orders.length}</div>}
                    </div>
                </div>
                <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Products</h3>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        {appLoading ? <Spinner size="sm"/> : <div className="text-2xl font-bold">{products.length}</div>}
                    </div>
                </div>
                <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 className="tracking-tight text-sm font-medium">Categories</h3>
                        <Tag className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="p-6 pt-0">
                        {appLoading ? <Spinner size="sm"/> : <div className="text-2xl font-bold">{categories.length}</div>}
                    </div>
                </div>
            </div>
            <div className="grid gap-4 md:gap-8 grid-cols-1 lg:grid-cols-2 mt-4 md:mt-8">
                <div className="rounded-xl border bg-white text-card-foreground shadow lg:col-span-2">
                    <SalesOverTimeChart />
                </div>
                <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6">
                        <h3 className="font-semibold">Category Performance</h3>
                    </div>
                    <div className="p-6 pt-0 h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis tickFormatter={(value: number) => `$${value/1000}k`} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                                <Bar dataKey="revenue" fill="#111827" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="rounded-xl border bg-white text-card-foreground shadow">
                    <div className="p-6">
                        <h3 className="font-semibold">Payment Methods</h3>
                    </div>
                    <div className="p-6 pt-0 h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={paymentMethodData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {paymentMethodData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="rounded-xl border bg-white text-card-foreground shadow lg:col-span-2">
                    <div className="p-6">
                        <h3 className="font-semibold">Live Order Feed</h3>
                        <p className="text-sm text-muted-foreground">Most recent orders.</p>
                    </div>
                    <div className="p-6 pt-0">
                        <div className="space-y-4">
                            {appLoading && <p>Loading orders...</p>}
                            {!appLoading && recentOrders.length === 0 && <p className="text-sm text-gray-500">No orders yet.</p>}
                            {recentOrders.map(order => (
                                <div key={order.id} className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                                      <User className="h-5 w-5"/>
                                    </div>
                                    <div className="grid gap-1">
                                        <p className="text-sm font-medium leading-none">{order.customerName}</p>
                                        <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                                    </div>
                                    <div className="ml-auto font-medium">{formatCurrency(order.totalAmount)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminDashboardPage;