import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchOrders, cancelOrder } from '../services/api';
import Navbar from './Navbar';

const orderStatusConfig = {
    PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700 border-yellow-300', icon: '⏳' },
    CONFIRMED: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700 border-blue-300', icon: '✅' },
    PROCESSING: { label: 'Processing', color: 'bg-indigo-100 text-indigo-700 border-indigo-300', icon: '🔄' },
    SHIPPED: { label: 'Shipped', color: 'bg-purple-100 text-purple-700 border-purple-300', icon: '🚚' },
    DELIVERED: { label: 'Delivered', color: 'bg-green-100 text-green-700 border-green-300', icon: '📦' },
    CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-300', icon: '❌' },
};

const paymentStatusConfig = {
    SUCCESS: { label: 'Paid', color: 'bg-green-100 text-green-700' },
    PENDING: { label: 'Payment Pending', color: 'bg-yellow-100 text-yellow-700' },
    FAILED: { label: 'Payment Failed', color: 'bg-red-100 text-red-700' },
    REFUNDED: { label: 'Refunded', color: 'bg-gray-100 text-gray-700' },
};

const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return 'N/A';
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
        return 'N/A';
    }
};

const normalizePaymentMethod = (order) => {
    const raw = (order.paymentMethod || order.payment?.method || '').toUpperCase();
    if (raw === 'COD' || raw === 'WALLET') return 'COD';
    if (raw === 'UPI') return 'UPI';
    if (raw === 'NET_BANKING') return 'NET BANKING';
    if (raw === 'CREDIT_CARD' || raw === 'DEBIT_CARD' || raw === 'CARD') return 'CARD';
    return raw || 'N/A';
};

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [cancelling, setCancelling] = useState(null);
    const navigate = useNavigate();

    const handleCancel = async (e, orderId) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        setCancelling(orderId);
        try {
            await cancelOrder(orderId);
            const data = await fetchOrders();
            setOrders(data);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel order');
        } finally {
            setCancelling(null);
        }
    };

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await fetchOrders();
                setOrders(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        loadOrders();
    }, []);

    const filtered = filterStatus === 'all'
        ? orders
        : orders.filter(o => o.status === filterStatus);

    const sortedOrders = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Order History</h1>
                        <p className="text-gray-500 mt-1">{orders.length} total order{orders.length !== 1 ? 's' : ''}</p>
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-sm"
                    >
                        <option value="all">All Orders</option>
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>

                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
                        Error loading orders: {error}
                    </div>
                )}

                {!loading && !error && sortedOrders.length === 0 && (
                    <div className="text-center py-20">
                        <span className="text-6xl mb-4 block">📋</span>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No orders found</h3>
                        <p className="text-gray-500">
                            {filterStatus === 'all'
                                ? 'Your order history will appear here once you place an order.'
                                : `No orders with status "${filterStatus}".`}
                        </p>
                    </div>
                )}

                {!loading && !error && sortedOrders.length > 0 && (
                    <div className="space-y-4">
                        {sortedOrders.map(order => {
                            const osCfg = orderStatusConfig[order.status] || orderStatusConfig.PENDING;
                            const psCfg = paymentStatusConfig[order.payment?.status] || paymentStatusConfig.PENDING;
                            const paymentMethodLabel = normalizePaymentMethod(order);
                            const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

                            return (
                                <div
                                    key={order.id}
                                    onClick={() => navigate(`/order-history/${order.id}`)}
                                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100"
                                >
                                    <div className="p-5">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            {/* Left: Order Info */}
                                            <div className="flex items-start gap-4 flex-1 min-w-0">
                                                <div className="w-11 h-11 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    <span className="text-lg">{order.autoGenerated ? '🔄' : '🛍️'}</span>
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-semibold text-gray-800 truncate">
                                                        {order.orderNumber || `Order #${order.id}`}
                                                    </h3>
                                                    <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-gray-500">
                                                        <span>{formatDate(order.createdAt)}</span>
                                                        {order.autoGenerated && (
                                                            <>
                                                                <span className="text-gray-300">•</span>
                                                                <span className="text-purple-600 font-medium">Auto-generated</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right: Amount, Status, Actions */}
                                            <div className="flex items-center gap-3 flex-shrink-0">
                                                <span className="text-lg font-bold text-gray-800">
                                                    Rs.{parseFloat(order.totalAmount || 0).toFixed(2)}
                                                </span>
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${osCfg.color}`}>
                                                    {osCfg.icon} {osCfg.label}
                                                </span>
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${psCfg.color}`}>
                                                    {psCfg.label}
                                                </span>
                                                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                                                    {paymentMethodLabel}
                                                </span>
                                                {canCancel && (
                                                    <button
                                                        onClick={(e) => handleCancel(e, order.id)}
                                                        disabled={cancelling === order.id}
                                                        className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors border border-red-200"
                                                    >
                                                        {cancelling === order.id ? 'Cancelling...' : 'Cancel'}
                                                    </button>
                                                )}
                                                <span className="text-gray-400 text-sm">→</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistory;