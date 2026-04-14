import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { fetchAdminOrders, updateOrderStatus } from '../services/api';

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [updatingId, setUpdatingId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await fetchAdminOrders();
            setOrders(data);
        } catch (err) {
            console.error('Failed to load orders', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        try {
            await updateOrderStatus(orderId, newStatus);
            await loadOrders();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update order status');
        } finally {
            setUpdatingId(null);
        }
    };

    const normalizePaymentMethod = (method) => {
        const value = (method || '').toUpperCase();
        if (value === 'WALLET' || value === 'COD') return 'COD';
        return value || 'N/A';
    };

    const getNextStatus = (currentStatus, paymentStatus, paymentMethod) => {
        const isCod = normalizePaymentMethod(paymentMethod) === 'COD';
        switch (currentStatus) {
            case 'PENDING':
                return paymentStatus === 'SUCCESS' || isCod ? 'CONFIRMED' : null;
            case 'CONFIRMED':
                return 'SHIPPED';
            case 'SHIPPED':
                return 'DELIVERED';
            default:
                return null;
        }
    };

    const statusBadge = (status) => {
        const colors = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            CONFIRMED: 'bg-blue-100 text-blue-800',
            PROCESSING: 'bg-indigo-100 text-indigo-800',
            SHIPPED: 'bg-purple-100 text-purple-800',
            DELIVERED: 'bg-green-100 text-green-800',
            CANCELLED: 'bg-red-100 text-red-800',
        };
        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
                {status}
            </span>
        );
    };

    const paymentBadge = (status) => {
        const colors = {
            SUCCESS: 'bg-green-100 text-green-800',
            PENDING: 'bg-yellow-100 text-yellow-800',
            FAILED: 'bg-red-100 text-red-800',
            REFUNDED: 'bg-gray-100 text-gray-800',
        };
        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
                {status}
            </span>
        );
    };

    const filteredOrders = filter === 'ALL'
        ? orders
        : orders.filter(o => o.orderStatus === filter);

    const statuses = ['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Orders</h2>
                        <p className="text-sm text-gray-500 mt-1">{orders.length} total orders</p>
                    </div>
                    {/* Filter pills */}
                    <div className="flex flex-wrap gap-2">
                        {statuses.map(s => (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                    filter === s
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-purple-300 hover:text-purple-600'
                                }`}
                            >
                                {s} {s !== 'ALL' && `(${orders.filter(o => o.orderStatus === s).length})`}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                        <p className="text-gray-500">No orders found</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredOrders.map(order => {
                                        const nextStatus = getNextStatus(order.orderStatus, order.paymentStatus, order.paymentMethod);
                                        const methodLabel = normalizePaymentMethod(order.paymentMethod);
                                        return (
                                            <tr key={order.orderId} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => navigate(`/admin/orders/${order.orderId}`)}
                                                        className="text-purple-600 hover:text-purple-800 font-medium text-sm hover:underline"
                                                    >
                                                        #{order.orderNumber || order.orderId}
                                                    </button>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                                                    <div className="text-xs text-gray-500">{order.customerEmail}</div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-sm font-semibold text-gray-900">₹{order.totalAmount?.toFixed(2)}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="space-y-1">
                                                        {paymentBadge(order.paymentStatus)}
                                                        <div className="text-xs text-gray-400">{methodLabel}</div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {statusBadge(order.orderStatus)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="text-sm text-gray-500">
                                                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                            day: '2-digit', month: 'short', year: 'numeric'
                                                        }) : '-'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {nextStatus ? (
                                                        <button
                                                            onClick={() => handleStatusUpdate(order.orderId, nextStatus)}
                                                            disabled={updatingId === order.orderId}
                                                            className="px-3 py-1.5 bg-purple-600 text-white text-xs font-medium rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {updatingId === order.orderId ? (
                                                                <span className="flex items-center gap-1">
                                                                    <span className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></span>
                                                                    Updating
                                                                </span>
                                                            ) : (
                                                                `Mark ${nextStatus}`
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

export default AdminOrders;
