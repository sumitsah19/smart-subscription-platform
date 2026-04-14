import React, { useEffect, useState } from 'react';
import { fetchSubscriptions, pauseSubscription, resumeSubscription, cancelSubscription } from '../services/api';
import Navbar from './Navbar';

const statusConfig = {
    ACTIVE: { label: 'Active', color: 'bg-green-100 text-green-700', icon: '✅' },
    PAUSED: { label: 'Paused', color: 'bg-yellow-100 text-yellow-700', icon: '⏸️' },
    CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: '❌' },
    EXPIRED: { label: 'Expired', color: 'bg-gray-100 text-gray-700', icon: '⏰' },
};

const SubscriptionList = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');

    const loadSubscriptions = async () => {
        try {
            setLoading(true);
            const data = await fetchSubscriptions();
            setSubscriptions(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadSubscriptions(); }, []);

    const handleAction = async (id, action) => {
        setActionLoading(`${id}-${action}`);
        try {
            if (action === 'pause') await pauseSubscription(id);
            else if (action === 'resume') await resumeSubscription(id);
            else if (action === 'cancel') {
                if (!window.confirm('Are you sure you want to cancel this subscription?')) {
                    setActionLoading(null);
                    return;
                }
                await cancelSubscription(id);
            }
            await loadSubscriptions();
        } catch (err) {
            alert('Action failed: ' + (err.response?.data?.message || err.message));
        } finally {
            setActionLoading(null);
        }
    };

    const filtered = filterStatus === 'all' 
        ? subscriptions 
        : subscriptions.filter(s => s.status === filterStatus);

    const counts = subscriptions.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">My Subscriptions</h1>
                    <p className="text-gray-500">Manage your recurring deliveries</p>
                </div>

                {/* Status Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {Object.entries(statusConfig).map(([key, cfg]) => (
                        <button
                            key={key}
                            onClick={() => setFilterStatus(filterStatus === key ? 'all' : key)}
                            className={`p-4 rounded-xl text-left transition-all ${filterStatus === key ? 'ring-2 ring-purple-500 shadow-md' : 'hover:shadow-md'} bg-white`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-2xl">{cfg.icon}</span>
                                <span className="text-2xl font-bold text-gray-800">{counts[key] || 0}</span>
                            </div>
                            <span className="text-sm text-gray-600">{cfg.label}</span>
                        </button>
                    ))}
                </div>

                {filterStatus !== 'all' && (
                    <button onClick={() => setFilterStatus('all')} className="mb-4 text-sm text-purple-600 hover:text-purple-800 font-medium">
                        Show all subscriptions
                    </button>
                )}

                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
                        Error loading subscriptions: {error}
                    </div>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <div className="text-center py-20">
                        <span className="text-6xl mb-4 block">📦</span>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">
                            {filterStatus === 'all' ? 'No subscriptions yet' : `No ${statusConfig[filterStatus]?.label.toLowerCase()} subscriptions`}
                        </h3>
                        <p className="text-gray-500">Browse products and subscribe to get started</p>
                    </div>
                )}

                {!loading && !error && filtered.length > 0 && (
                    <div className="space-y-4">
                        {filtered.map(sub => {
                            const cfg = statusConfig[sub.status] || statusConfig.ACTIVE;
                            return (
                                <div key={sub.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                                <span className="text-2xl">📦</span>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800 text-lg">{sub.productName || `Product #${sub.productId}`}</h3>
                                                <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
                                                    <span>Qty: {sub.quantity}</span>
                                                    <span>•</span>
                                                    <span>Every {sub.frequencyDays} days</span>
                                                    {sub.nextDeliveryDate && (
                                                        <>
                                                            <span>•</span>
                                                            <span>Next: {new Date(sub.nextDeliveryDate).toLocaleDateString()}</span>
                                                        </>
                                                    )}
                                                </div>
                                                {sub.price && (
                                                    <p className="text-purple-600 font-semibold mt-1">Rs.{sub.price} per delivery</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
                                                {cfg.icon} {cfg.label}
                                            </span>
                                            {sub.status === 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleAction(sub.id, 'pause')}
                                                    disabled={actionLoading === `${sub.id}-pause`}
                                                    className="px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg hover:bg-yellow-100 text-sm font-medium disabled:opacity-50"
                                                >
                                                    {actionLoading === `${sub.id}-pause` ? '...' : '⏸️ Pause'}
                                                </button>
                                            )}
                                            {sub.status === 'PAUSED' && (
                                                <button
                                                    onClick={() => handleAction(sub.id, 'resume')}
                                                    disabled={actionLoading === `${sub.id}-resume`}
                                                    className="px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-sm font-medium disabled:opacity-50"
                                                >
                                                    {actionLoading === `${sub.id}-resume` ? '...' : '▶️ Resume'}
                                                </button>
                                            )}
                                            {(sub.status === 'ACTIVE' || sub.status === 'PAUSED') && (
                                                <button
                                                    onClick={() => handleAction(sub.id, 'cancel')}
                                                    disabled={actionLoading === `${sub.id}-cancel`}
                                                    className="px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 text-sm font-medium disabled:opacity-50"
                                                >
                                                    {actionLoading === `${sub.id}-cancel` ? '...' : '❌ Cancel'}
                                                </button>
                                            )}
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

export default SubscriptionList;