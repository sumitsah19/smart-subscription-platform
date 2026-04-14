import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchOrderById, cancelOrder } from '../services/api';
import Navbar from './Navbar';

const statusSteps = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

const statusLabels = {
    PENDING: 'Order Placed',
    CONFIRMED: 'Confirmed',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};

const statusColors = {
    PENDING: 'text-yellow-600',
    CONFIRMED: 'text-blue-600',
    PROCESSING: 'text-indigo-600',
    SHIPPED: 'text-purple-600',
    DELIVERED: 'text-green-600',
    CANCELLED: 'text-red-600',
};

const paymentStatusBadge = {
    SUCCESS: { label: 'Paid', cls: 'bg-green-100 text-green-700' },
    PENDING: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700' },
    FAILED: { label: 'Failed', cls: 'bg-red-100 text-red-700' },
    REFUNDED: { label: 'Refunded', cls: 'bg-gray-100 text-gray-600' },
};

const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return 'N/A';
        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
        return 'N/A';
    }
};

const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return 'N/A';
        return d.toLocaleString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    } catch {
        return 'N/A';
    }
};

const OrderDetail = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchOrderById(orderId);
                setOrder(data);
            } catch (err) {
                setError(err.response?.data?.message || err.message || 'Failed to load order');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [orderId]);

    const handleCancel = async () => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        setCancelling(true);
        try {
            await cancelOrder(orderId);
            const data = await fetchOrderById(orderId);
            setOrder(data);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel order');
        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex justify-center items-center py-32">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-4xl mx-auto px-4 py-12">
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
                        {error}
                    </div>
                    <button onClick={() => navigate('/order-history')} className="mt-4 text-purple-600 hover:underline">
                        ← Back to Order History
                    </button>
                </div>
            </div>
        );
    }

    if (!order) return null;

    const isCancelled = order.status === 'CANCELLED';
    const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';
    const currentStepIndex = statusSteps.indexOf(order.status);
    const payment = order.payment || {};
    const psBadge = paymentStatusBadge[payment.status] || paymentStatusBadge.PENDING;
    const items = order.items || [];

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/order-history')}
                    className="flex items-center gap-1 text-gray-600 hover:text-purple-600 transition-colors mb-6 text-sm"
                >
                    ← Back to Order History
                </button>

                {/* Order Header */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                {order.orderNumber || `Order #${order.id}`}
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">
                                Placed on {formatDateTime(order.createdAt)}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-2xl font-bold ${statusColors[order.status] || 'text-gray-800'}`}>
                                {statusLabels[order.status] || order.status}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Order Timeline */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-5">Order Timeline</h2>
                    {isCancelled ? (
                        <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg">
                            <span className="text-2xl">❌</span>
                            <div>
                                <p className="font-medium text-red-700">Order Cancelled</p>
                                <p className="text-red-500 text-sm">This order has been cancelled.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between">
                            {statusSteps.map((step, idx) => {
                                const isCompleted = currentStepIndex >= idx;
                                const isCurrent = currentStepIndex === idx;
                                return (
                                    <React.Fragment key={step}>
                                        <div className="flex flex-col items-center flex-1">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                                                ${isCompleted
                                                    ? 'bg-purple-600 border-purple-600 text-white'
                                                    : 'bg-white border-gray-300 text-gray-400'}
                                                ${isCurrent ? 'ring-4 ring-purple-100' : ''}`}
                                            >
                                                {isCompleted ? '✓' : idx + 1}
                                            </div>
                                            <span className={`text-xs mt-2 font-medium text-center
                                                ${isCompleted ? 'text-purple-700' : 'text-gray-400'}`}>
                                                {statusLabels[step]}
                                            </span>
                                        </div>
                                        {idx < statusSteps.length - 1 && (
                                            <div className={`flex-1 h-1 mx-1 rounded-full transition-all
                                                ${currentStepIndex > idx ? 'bg-purple-600' : 'bg-gray-200'}`}
                                            />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Products Ordered */}
                {items.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Products Ordered</h2>
                        <div className="divide-y divide-gray-100">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                                        {item.productImage ? (
                                            <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                                        ) : (
                                            <span className="text-2xl">📦</span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-800 truncate">{item.productName || 'Product'}</h4>
                                        {item.productType && (
                                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full mt-1 inline-block">
                                                {item.productType}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-sm text-gray-500">
                                            Rs.{parseFloat(item.priceAtTime || 0).toFixed(2)} × {item.quantity}
                                        </p>
                                        <p className="font-semibold text-gray-800">
                                            Rs.{parseFloat(item.subtotal || 0).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">
                            <span className="font-semibold text-gray-700">Total</span>
                            <span className="text-xl font-bold text-gray-800">
                                Rs.{parseFloat(order.totalAmount || 0).toFixed(2)}
                            </span>
                        </div>
                    </div>
                )}

                {/* Delivery & Payment Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Delivery Information */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Delivery Information</h2>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Delivery Address</span>
                                <span className="text-gray-800 font-medium text-right max-w-[60%]">
                                    {order.deliveryAddress || 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Expected Delivery</span>
                                <span className="text-gray-800 font-medium">
                                    {formatDate(order.expectedDeliveryDate)}
                                </span>
                            </div>
                            {order.courierPartner && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Courier Partner</span>
                                    <span className="text-gray-800 font-medium">{order.courierPartner}</span>
                                </div>
                            )}
                            {order.trackingId && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Tracking ID</span>
                                    <span className="text-purple-600 font-medium">{order.trackingId}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Payment Information */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment Information</h2>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500">Status</span>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${psBadge.cls}`}>
                                    {psBadge.label}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Method</span>
                                <span className="text-gray-800 font-medium">
                                    {order.paymentMethod || payment.method || 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Amount</span>
                                <span className="text-gray-800 font-medium">
                                    Rs.{parseFloat(payment.amount || order.totalAmount || 0).toFixed(2)}
                                </span>
                            </div>
                            {payment.transactionId && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Transaction ID</span>
                                    <span className="text-gray-800 font-medium text-xs">{payment.transactionId}</span>
                                </div>
                            )}
                            {payment.createdAt && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Paid At</span>
                                    <span className="text-gray-800 font-medium">{formatDateTime(payment.createdAt)}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-wrap gap-3">
                    {canCancel && (
                        <button
                            onClick={handleCancel}
                            disabled={cancelling}
                            className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50"
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                    <button
                        onClick={() => navigate('/order-history')}
                        className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                    >
                        Back to Orders
                    </button>
                    {order.status === 'DELIVERED' && (
                        <button
                            onClick={() => window.print()}
                            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm"
                        >
                            Print Invoice
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;
