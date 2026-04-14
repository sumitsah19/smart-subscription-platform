import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import {
    fetchAnalyticsOverview,
    fetchUserAnalytics,
    fetchTrends,
    fetchRecommendationDebug,
} from '../services/api';

function AdminAnalytics() {
    const [activeTab, setActiveTab] = useState('overview');
    const [overview, setOverview] = useState(null);
    const [trends, setTrends] = useState(null);
    const [userAnalytics, setUserAnalytics] = useState(null);
    const [recDebug, setRecDebug] = useState(null);
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (activeTab === 'overview') loadOverview();
        if (activeTab === 'trends') loadTrends();
    }, [activeTab]);

    const loadOverview = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchAnalyticsOverview();
            setOverview(data);
        } catch (err) {
            setError('Failed to load analytics overview');
        } finally {
            setLoading(false);
        }
    };

    const loadTrends = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchTrends();
            setTrends(data);
        } catch (err) {
            setError('Failed to load trends data');
        } finally {
            setLoading(false);
        }
    };

    const loadUserAnalytics = async () => {
        if (!userId.trim()) return;
        setLoading(true);
        setError('');
        setUserAnalytics(null);
        try {
            const data = await fetchUserAnalytics(userId.trim());
            setUserAnalytics(data);
        } catch (err) {
            setError(err.response?.status === 404 ? 'User not found' : 'Failed to load user analytics');
        } finally {
            setLoading(false);
        }
    };

    const loadRecDebug = async () => {
        if (!userId.trim()) return;
        setLoading(true);
        setError('');
        setRecDebug(null);
        try {
            const data = await fetchRecommendationDebug(userId.trim());
            setRecDebug(data);
        } catch (err) {
            setError('Failed to load recommendation debug data');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'users', label: 'User Insights' },
        { id: 'trends', label: 'Trends' },
        { id: 'recommendations', label: 'Rec. Debug' },
    ];

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Tab Navigation */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 inline-flex gap-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setError(''); }}
                            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                                activeTab === tab.id
                                    ? 'bg-purple-600 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {/* ─── Overview Tab ──────────────────────────────────────── */}
                {activeTab === 'overview' && !loading && overview && (
                    <div className="space-y-6">
                        {/* Stat Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                            {[
                                { label: 'Total Events', value: overview.totalEvents, color: 'purple', icon: '📊' },
                                { label: 'Purchases', value: overview.totalPurchases, color: 'green', icon: '🛒' },
                                { label: 'Views', value: overview.totalViews, color: 'blue', icon: '👁️' },
                                { label: 'Add to Cart', value: overview.totalAddToCart, color: 'orange', icon: '🛍️' },
                                { label: 'Searches', value: overview.totalSearches, color: 'pink', icon: '🔍' },
                            ].map((stat) => (
                                <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-2xl">{stat.icon}</span>
                                    </div>
                                    <p className="text-2xl font-bold text-gray-900">{stat.value?.toLocaleString() || 0}</p>
                                    <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Most Active Users */}
                        {overview.mostActiveUsers?.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-800">Most Active Users</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Events</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {overview.mostActiveUsers.map((user, idx) => (
                                                <tr key={user.userId} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                                                            idx === 0 ? 'bg-yellow-100 text-yellow-800' :
                                                            idx === 1 ? 'bg-gray-100 text-gray-800' :
                                                            idx === 2 ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-50 text-gray-600'
                                                        }`}>
                                                            {idx + 1}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-bold">
                                                                {(user.fullName || 'U').charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                                                                <p className="text-xs text-gray-500">ID: {user.userId}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                            {user.eventCount}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── User Insights Tab ────────────────────────────────── */}
                {activeTab === 'users' && (
                    <div className="space-y-6">
                        {/* Search Bar */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Look up User Behavior</h3>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && loadUserAnalytics()}
                                    placeholder="Enter User ID..."
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                />
                                <button
                                    onClick={loadUserAnalytics}
                                    disabled={loading || !userId.trim()}
                                    className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                                >
                                    Search
                                </button>
                            </div>
                        </div>

                        {/* User Analytics Result */}
                        {!loading && userAnalytics && (
                            <div className="space-y-6">
                                {/* User Info */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-white flex items-center justify-center text-xl font-bold">
                                            {(userAnalytics.fullName || 'U').charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">{userAnalytics.fullName}</h3>
                                            <p className="text-sm text-gray-500">{userAnalytics.email}</p>
                                        </div>
                                        <div className="ml-auto text-right">
                                            <p className="text-sm text-gray-500">Purchase Frequency</p>
                                            <p className="text-2xl font-bold text-purple-600">{userAnalytics.purchaseFrequency || 0}</p>
                                        </div>
                                        {userAnalytics.lastActivityDate && (
                                            <div className="text-right">
                                                <p className="text-sm text-gray-500">Last Active</p>
                                                <p className="text-sm font-medium text-gray-700">
                                                    {new Date(userAnalytics.lastActivityDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Top Categories */}
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-md font-semibold text-gray-800 mb-4">Top Categories</h4>
                                        {userAnalytics.topCategories?.length > 0 ? (
                                            <div className="space-y-3">
                                                {userAnalytics.topCategories.map((cat, idx) => (
                                                    <div key={idx} className="flex items-center justify-between">
                                                        <span className="text-sm text-gray-700">{cat.category}</span>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            {cat.count}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-400">No category data</p>
                                        )}
                                    </div>

                                    {/* Most Viewed */}
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-md font-semibold text-gray-800 mb-4">Most Viewed Products</h4>
                                        {userAnalytics.mostViewedProducts?.length > 0 ? (
                                            <div className="space-y-3">
                                                {userAnalytics.mostViewedProducts.map((p, idx) => (
                                                    <div key={idx} className="flex items-center justify-between">
                                                        <span className="text-sm text-gray-700 truncate max-w-[180px]">{p.productName}</span>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            {p.count} views
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-400">No view data</p>
                                        )}
                                    </div>

                                    {/* Most Purchased */}
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-md font-semibold text-gray-800 mb-4">Most Purchased Products</h4>
                                        {userAnalytics.mostPurchasedProducts?.length > 0 ? (
                                            <div className="space-y-3">
                                                {userAnalytics.mostPurchasedProducts.map((p, idx) => (
                                                    <div key={idx} className="flex items-center justify-between">
                                                        <span className="text-sm text-gray-700 truncate max-w-[180px]">{p.productName}</span>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                            {p.count} buys
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-400">No purchase data</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── Trends Tab ───────────────────────────────────────── */}
                {activeTab === 'trends' && !loading && trends && (
                    <div className="space-y-6">
                        {/* Conversion Rate */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">View → Purchase Conversion Rate</h3>
                            <div className="flex items-center gap-4">
                                <span className="text-4xl font-bold text-purple-600">
                                    {(trends.overallViewToPurchaseRate * 100).toFixed(1)}%
                                </span>
                                <div className="flex-1 bg-gray-200 rounded-full h-3 max-w-md">
                                    <div
                                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(trends.overallViewToPurchaseRate * 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Top Selling Products */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-800">Top Selling Products</h3>
                                </div>
                                {trends.topSellingProducts?.length > 0 ? (
                                    <div className="divide-y divide-gray-200">
                                        {trends.topSellingProducts.map((p, idx) => (
                                            <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                                <div className="flex items-center gap-3">
                                                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                                        idx === 0 ? 'bg-yellow-100 text-yellow-800' :
                                                        idx === 1 ? 'bg-gray-100 text-gray-800' :
                                                        idx === 2 ? 'bg-orange-100 text-orange-800' :
                                                        'bg-gray-50 text-gray-600'
                                                    }`}>{idx + 1}</span>
                                                    <span className="text-sm font-medium text-gray-900">{p.productName}</span>
                                                </div>
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    {p.purchaseCount} sold
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-400 text-sm">No sales data yet</div>
                                )}
                            </div>

                            {/* Fastest Growing Categories */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-800">Fastest Growing Categories</h3>
                                </div>
                                {trends.fastestGrowingCategories?.length > 0 ? (
                                    <div className="divide-y divide-gray-200">
                                        {trends.fastestGrowingCategories.map((cat, idx) => (
                                            <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                                <span className="text-sm font-medium text-gray-900">{cat.category}</span>
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {cat.recentPurchases} purchases
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-400 text-sm">No category data yet</div>
                                )}
                            </div>
                        </div>

                        {/* Behavior Summary */}
                        {trends.summary && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Behavior Summary</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {trends.summary.mostPurchasedProductName && (
                                        <div className="bg-green-50 rounded-lg p-4">
                                            <p className="text-xs text-green-600 uppercase font-medium mb-1">Most Purchased Product</p>
                                            <p className="text-lg font-bold text-green-900">{trends.summary.mostPurchasedProductName}</p>
                                            <p className="text-sm text-green-700">{trends.summary.mostPurchasedCount} purchases</p>
                                        </div>
                                    )}
                                    {trends.summary.mostViewedProductName && (
                                        <div className="bg-blue-50 rounded-lg p-4">
                                            <p className="text-xs text-blue-600 uppercase font-medium mb-1">Most Viewed Product</p>
                                            <p className="text-lg font-bold text-blue-900">{trends.summary.mostViewedProductName}</p>
                                            <p className="text-sm text-blue-700">{trends.summary.mostViewedCount} views</p>
                                        </div>
                                    )}
                                    {trends.summary.mostActiveUserName && (
                                        <div className="bg-purple-50 rounded-lg p-4">
                                            <p className="text-xs text-purple-600 uppercase font-medium mb-1">Most Active User</p>
                                            <p className="text-lg font-bold text-purple-900">{trends.summary.mostActiveUserName}</p>
                                            <p className="text-sm text-purple-700">{trends.summary.mostActiveUserEvents} events</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── Recommendation Debug Tab ─────────────────────────── */}
                {activeTab === 'recommendations' && (
                    <div className="space-y-6">
                        {/* Search Bar */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Recommendation Engine Debug</h3>
                            <p className="text-sm text-gray-500 mb-4">Enter a user ID to see how the recommendation engine computes weighted category scores and product suggestions.</p>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && loadRecDebug()}
                                    placeholder="Enter User ID..."
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                />
                                <button
                                    onClick={loadRecDebug}
                                    disabled={loading || !userId.trim()}
                                    className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                                >
                                    Debug
                                </button>
                            </div>
                        </div>

                        {/* Debug Result */}
                        {!loading && recDebug && (
                            <div className="space-y-6">
                                {/* Category Scores */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <h4 className="text-md font-semibold text-gray-800 mb-4">
                                        Weighted Category Scores
                                        <span className="text-xs font-normal text-gray-500 ml-2">(PURCHASE=5, ADD_TO_CART=3, VIEW=1)</span>
                                    </h4>
                                    {recDebug.categoryScores?.length > 0 ? (
                                        <div className="space-y-3">
                                            {recDebug.categoryScores.map((item) => {
                                                    const maxScore = recDebug.categoryScores[0]?.score || 1;
                                                    return (
                                                        <div key={item.category} className="flex items-center gap-4">
                                                            <span className="text-sm font-medium text-gray-700 w-32 truncate">{item.category}</span>
                                                            <div className="flex-1 bg-gray-200 rounded-full h-4">
                                                                <div
                                                                    className={`h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2 ${item.isTop3 ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 'bg-gray-400'}`}
                                                                    style={{ width: `${(item.score / maxScore) * 100}%`, minWidth: '2rem' }}
                                                                >
                                                                    <span className="text-[10px] font-bold text-white">{item.score}</span>
                                                                </div>
                                                            </div>
                                                            {item.isTop3 && <span className="text-xs text-purple-600 font-medium">TOP 3</span>}
                                                        </div>
                                                    );
                                                })}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-400">No behavior data for this user</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Top 3 Categories */}
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-md font-semibold text-gray-800 mb-4">Top 3 Selected Categories</h4>
                                        {recDebug.top3Categories?.length > 0 ? (
                                            <div className="flex gap-2 flex-wrap">
                                                {recDebug.top3Categories.map((cat, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                                                        #{idx + 1} {cat}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-400">No categories selected</p>
                                        )}
                                    </div>

                                    {/* Excluded Product IDs */}
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                        <h4 className="text-md font-semibold text-gray-800 mb-4">Excluded Products (Already Purchased)</h4>
                                        {recDebug.excludedProductIds?.length > 0 ? (
                                            <div className="flex gap-2 flex-wrap">
                                                {recDebug.excludedProductIds.map((id) => (
                                                    <span key={id} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        ID: {id}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-400">No exclusions</p>
                                        )}
                                    </div>
                                </div>

                                {/* Recommended Products */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <h4 className="text-md font-semibold text-gray-800">Recommended Products</h4>
                                    </div>
                                    {recDebug.recommendedProducts?.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {recDebug.recommendedProducts.map((product, idx) => (
                                                        <tr key={idx} className="hover:bg-gray-50">
                                                            <td className="px-6 py-4 text-sm text-gray-500">{idx + 1}</td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.productName}</td>
                                                            <td className="px-6 py-4 text-sm text-gray-600">{product.reason || '—'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="p-6 text-center text-gray-400 text-sm">No recommendations generated</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

export default AdminAnalytics;
