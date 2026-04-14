import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, fetchRecommendations, addToCart as apiAddToCart } from '../services/api';
import Navbar from './Navbar';
import { useCart } from '../contexts/CartContext';

const Home = () => {
    const navigate = useNavigate();
    const user = getCurrentUser();
    const [searchQuery, setSearchQuery] = useState('');

    const [recommendations, setRecommendations] = useState([]);
    const [loadingRecs, setLoadingRecs] = useState(true);
    const [addingToCartId, setAddingToCartId] = useState(null);
    const [, setCartSuccess] = useState(null);
    const { refreshCart } = useCart();

    const categories = [
        { name: 'Groceries', icon: '🛒', color: 'from-green-400 to-green-600' },
        { name: 'Medicines', icon: '💊', color: 'from-blue-400 to-blue-600' },
        { name: 'Care', icon: '👶🐕🧴', color: 'from-pink-400 to-purple-600', slug: 'care' },
        { name: 'Home Care', icon: '🏠', color: 'from-indigo-400 to-indigo-600' },
        { name: 'Snacks', icon: '🍿', color: 'from-orange-400 to-orange-600' },
        { name: 'Beverages', icon: '🥤', color: 'from-red-400 to-red-600' },
    ];

    useEffect(() => {
        const loadRecs = async () => {
            try {
                const data = await fetchRecommendations();
                setRecommendations(data || []);
            } catch (err) {
                console.error('Failed to load recommendations', err);
            } finally {
                setLoadingRecs(false);
            }
        };
        loadRecs();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            {user && <Navbar />}
            
            {/* Header - only show if not logged in */}
            {!user && (
                <header className="bg-white shadow-sm sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-8">
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                mahinatpurbazzar
                            </h1>
                            <div className="hidden md:block">
                                <p className="text-sm font-semibold text-gray-800">Auto-delivery in 30 days</p>
                                <p className="text-xs text-gray-500">Your daily essentials delivered</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="relative hidden md:block">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && searchQuery.trim()) {
                                            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
                                        }
                                    }}
                                    className="w-96 px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                                <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                            </div>
                            <button
                                onClick={() => navigate('/login')}
                                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
                            >
                                Login
                            </button>
                        </div>
                    </div>
                </header>
            )}

            {/* Hero Banner */}
            <section className="bg-gradient-to-r from-green-500 via-green-400 to-yellow-300 text-white py-4 px-2">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="max-w-2xl">
                        <h3 className="text-5xl font-bold mb-2">Never run out of essentials</h3>
                        <p className="text-xl mb-2">
                            Subscribe & save on daily essentials. Get farm-fresh groceries, medicines, pet supplies & more delivered automatically
                        </p>
                        <button
                            onClick={() => navigate(user ? '/products' : '/register')}
                            className="px-8 py-4 bg-white text-purple-600 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg"
                        >
                            Start Subscription
                        </button>
                    </div>
                    <div className="hidden lg:block">
                        <div className="text-9xl">🛒</div>
                    </div>
                </div>
            </section>

            {/* Promotional Cards */}
            <section className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Pharmacy Card */}
                    <div onClick={() => navigate('/category/medicines')} className="bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl cursor-pointer transition-all transform hover:-translate-y-1 hover:shadow-2xl">
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold mb-2">Medicines delivered</h3>
                            <p className="text-cyan-50 mb-4">Prescription drugs, OTC medicines & health essentials</p>
                            <button 
                                onClick={() => navigate('/category/medicines')}
                                className="px-6 py-2 bg-white text-cyan-600 rounded-lg font-semibold hover:bg-cyan-50 transition-all"
                            >
                                Explore
                            </button>
                        </div>
                        <div className="absolute right-4 bottom-4 text-8xl opacity-20">💊</div>
                    </div>

                    {/* Beauty Products Card */}
                    <div onClick={() => navigate('/category/beauty-personal-care')} className="bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl cursor-pointer transition-all transform hover:-translate-y-1 hover:shadow-2xl">
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold mb-2">Beauty products</h3>
                            <p className="text-yellow-50 mb-4">Skincare, makeup, haircare & beauty essentials delivered</p>
                            <button 
                                onClick={() => navigate('/category/beauty-personal-care')}
                                className="px-6 py-2 bg-white text-yellow-600 rounded-lg font-semibold hover:bg-yellow-50 transition-all"
                            >
                                Explore
                            </button>
                        </div>
                        <div className="absolute right-4 bottom-4 text-8xl opacity-20">💄</div>
                    </div>

                    {/* Groceries Card */}
                    <div onClick={() => navigate('/category/groceries')} className="bg-gradient-to-br from-green-400 to-green-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl cursor-pointer transition-all transform hover:-translate-y-1 hover:shadow-2xl">
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold mb-2">Fresh Groceries</h3>
                            <p className="text-green-50 mb-4">Farm-fresh fruits, vegetables & daily essentials</p>
                            <button 
                                onClick={() => navigate('/category/groceries')}
                                className="px-6 py-2 bg-white text-green-600 rounded-lg font-semibold hover:bg-green-50 transition-all"
                            >
                                Explore
                            </button>
                        </div>
                        <div className="absolute right-4 bottom-4 text-8xl opacity-20">🥬</div>
                    </div>
                </div>
            </section>

            

            {/* Categories Grid */}
            <section className="max-w-7xl mx-auto px-4 py-12">
                <h2 className="text-3xl font-bold mb-8 text-gray-800">Shop by Category</h2>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {categories.map((category, idx) => (
                        <div
                            key={idx}
                            onClick={() => navigate(`/category/${category.slug || category.name.toLowerCase().replace(/\s+/g, '-')}`)}
                            className="cursor-pointer group"
                        >
                            <div className={`bg-gradient-to-br ${category.color} rounded-2xl p-8 text-center shadow-md hover:shadow-xl transition-all transform hover:-translate-y-2 h-40 flex items-center justify-center`}>
                                <span className="text-6xl group-hover:scale-110 transition-transform">{category.icon}</span>
                            </div>
                            <p className="text-base font-semibold text-gray-700 mt-3 text-center">{category.name}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Popular Products */}
            <section className="max-w-7xl mx-auto px-4 py-12">
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Popular Products</h2>

                {loadingRecs ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                ) : recommendations.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No popular products at the moment.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {recommendations.slice(0, 8).map((product) => (
                            <div key={product.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group">
                                <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-5xl relative">
                                    {product.imageUrl ? (
                                        <img src={product.imageUrl} alt={product.name} className="max-h-full object-contain" />
                                    ) : (
                                        <>📦</>
                                    )}
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-lg text-gray-800 mb-1 line-clamp-1">{product.name}</h3>
                                    <p className="text-sm text-gray-500 mb-2 line-clamp-2">{product.description}</p>
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-2xl font-bold text-purple-600">Rs.{product.price}</span>
                                    </div>
                                    <div className="space-y-2">
                                        <button
                                            onClick={async () => {
                                                if (!user) { navigate('/login'); return; }
                                                try {
                                                    setAddingToCartId(product.id);
                                                    await apiAddToCart(product.id, 1);
                                                    refreshCart();
                                                    setCartSuccess(product.id);
                                                } catch (err) {
                                                    alert(err.response?.data?.error || err.message);
                                                } finally {
                                                    setAddingToCartId(null);
                                                }
                                            }}
                                            disabled={addingToCartId === product.id}
                                            className="w-full py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50"
                                        >
                                            {addingToCartId === product.id ? '...' : '🛒 Add to Cart'}
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (!user) { navigate('/login'); return; }
                                                navigate('/checkout', { state: { product, quantity: 1 } });
                                            }}
                                            className="w-full py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 transition-all"
                                        >
                                            ⚡ Buy Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Features Section */}
            <section className="bg-white py-16 px-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-3xl font-bold mb-12 text-center text-gray-800">Why Subscribe with Us?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center p-6">
                            <div className="text-6xl mb-4">⚡</div>
                            <h3 className="text-xl font-bold mb-2">Auto Delivery</h3>
                            <p className="text-gray-600">Never miss a reorder. Get products delivered automatically based on your schedule</p>
                        </div>
                        <div className="text-center p-6">
                            <div className="text-6xl mb-4">💰</div>
                            <h3 className="text-xl font-bold mb-2">Save Money</h3>
                            <p className="text-gray-600">Exclusive subscription discounts on all products. Save up to 20%</p>
                        </div>
                        <div className="text-center p-6">
                            <div className="text-6xl mb-4">🎯</div>
                            <h3 className="text-xl font-bold mb-2">Smart Recommendations</h3>
                            <p className="text-gray-600">AI-powered suggestions based on your purchase history and preferences</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-8 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <h3 className="text-2xl font-bold mb-2">mahinatpurbazzar</h3>
                    <p className="text-gray-400">Your daily essentials delivered</p>
                    <p className="text-gray-500 text-sm mt-4">&copy; 2026 mahinatpurbazzar. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
