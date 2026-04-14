import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { fetchAdminOrderDetail, updateOrderStatus } from '../services/api';

function AdminOrderDetail() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    const loadOrder = useCallback(async () => {
        try {
            const data = await fetchAdminOrderDetail(orderId);
            setOrder(data);
        } catch (err) {
            console.error('Failed to load order detail', err);
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        loadOrder();
    }, [loadOrder]);

    const normalizePaymentMethod = (method) => {
        const value = (method || '').toUpperCase();
        if (value === 'WALLET' || value === 'COD') return 'COD';
        return value || 'N/A';
    };

    const getNextStatus = (currentStatus, paymentStatus, paymentMethod) => {
        const isCod = normalizePaymentMethod(paymentMethod) === 'COD';
        switch (currentStatus) {
            case 'PENDING': return paymentStatus === 'SUCCESS' || isCod ? 'CONFIRMED' : null;
            case 'CONFIRMED': return 'SHIPPED';
            case 'SHIPPED': return 'DELIVERED';
            default: return null;
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        setUpdating(true);
        try {
            await updateOrderStatus(orderId, newStatus);
            await loadOrder();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const statusColor = (status) => {
        const map = {
            PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-200',
            SHIPPED: 'bg-purple-100 text-purple-800 border-purple-200',
            DELIVERED: 'bg-green-100 text-green-800 border-green-200',
            CANCELLED: 'bg-red-100 text-red-800 border-red-200',
            SUCCESS: 'bg-green-100 text-green-800',
            FAILED: 'bg-red-100 text-red-800',
        };
        return map[status] || 'bg-gray-100 text-gray-800';
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
                </div>
            </AdminLayout>
        );
    }

    if (!order) {
        return (
            <AdminLayout>
                <div className="text-center py-20">
                    <p className="text-gray-500 text-lg">Order not found</p>
                    <button onClick={() => navigate('/admin/orders')} className="mt-4 text-purple-600 hover:underline">
                        Back to Orders
                    </button>
                </div>
            </AdminLayout>
        );
    }

    const nextStatus = getNextStatus(order.orderStatus, order.paymentStatus, order.paymentMethod);
    const methodLabel = normalizePaymentMethod(order.paymentMethod);

    const statusSteps = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
    const currentStepIndex = statusSteps.indexOf(order.orderStatus);

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Back + Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/admin/orders')}
                            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">Order #{order.orderNumber || order.orderId}</h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                Placed on {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : '-'}
                            </p>
                        </div>
                    </div>
                    {nextStatus && (
                        <button
                            onClick={() => handleStatusUpdate(nextStatus)}
                            disabled={updating}
                            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm disabled:opacity-50"
                        >
                            {updating ? 'Updating...' : `Mark as ${nextStatus}`}
                        </button>
                    )}
                </div>

                {/* Status Timeline */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        {statusSteps.map((step, i) => (
                            <React.Fragment key={step}>
                                <div className="flex flex-col items-center">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                                        i <= currentStepIndex
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-gray-200 text-gray-400'
                                    }`}>
                                        {i < currentStepIndex ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        ) : (
                                            i + 1
                                        )}
                                    </div>
                                    <span className={`text-xs mt-2 font-medium ${
                                        i <= currentStepIndex ? 'text-purple-600' : 'text-gray-400'
                                    }`}>
                                        {step}
                                    </span>
                                </div>
                                {i < statusSteps.length - 1 && (
                                    <div className={`flex-1 h-1 mx-2 rounded ${
                                        i < currentStepIndex ? 'bg-purple-600' : 'bg-gray-200'
                                    }`}></div>
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Customer Info */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Customer</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                                    {(order.customerName || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">{order.customerName}</p>
                                    <p className="text-sm text-gray-500">{order.customerEmail}</p>
                                </div>
                            </div>
                            {order.customerPhone && (
                                <p className="text-sm text-gray-600">📞 {order.customerPhone}</p>
                            )}
                            {order.deliveryAddress && (
                                <p className="text-sm text-gray-600">📍 {order.deliveryAddress}</p>
                            )}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Order Summary</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Total Amount</span>
                                <span className="text-lg font-bold text-gray-900">₹{order.totalAmount?.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Order Status</span>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor(order.orderStatus)}`}>
                                    {order.orderStatus}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Auto Generated</span>
                                <span className="text-sm text-gray-700">{order.autoGenerated ? 'Yes' : 'No'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Payment</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Status</span>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor(order.paymentStatus)}`}>
                                    {order.paymentStatus}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Method</span>
                                <span className="text-sm font-medium text-gray-700">{methodLabel}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Order Items Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                            Order Items ({order.items?.length || 0})
                        </h3>
                    </div>
                    {order.items && order.items.length > 0 ? (
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Price at Time</th>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                    <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Line Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {order.items.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {item.productImageUrl ? (
                                                    <img src={item.productImageUrl} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <span className="font-medium text-gray-900 text-sm">{item.productName}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">₹{item.priceAtTime?.toFixed(2)}</td>
                                        <td className="px-6 py-4 text-sm text-gray-700">×{item.quantity}</td>
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">₹{item.lineTotal?.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="bg-gray-50 border-t border-gray-200">
                                    <td colSpan={3} className="px-6 py-4 text-sm font-semibold text-gray-700 text-right">Total</td>
                                    <td className="px-6 py-4 text-base font-bold text-purple-600 text-right">₹{order.totalAmount?.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    ) : (
                        <div className="p-8 text-center text-gray-400">
                            No items found for this order
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

export default AdminOrderDetail;
