import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRecommendations, getCurrentUser, addToCart } from '../services/api';
import Navbar from './Navbar';
import { useCart } from '../contexts/CartContext';

function Recommendations() {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingToCartId, setAddingToCartId] = useState(null);
    const [cartSuccess, setCartSuccess] = useState(null);
    const navigate = useNavigate();
    const user = getCurrentUser();
    const { refreshCart } = useCart();

    // Quick navigation helpers for the feature cards
    const goToPopular = () => navigate('/products?filter=popular');
    const goToPurchaseHistory = () => navigate('/products?filter=purchase_history');
    const goToComplementary = () => navigate('/products?filter=complementary');

    const handleKeyPress = (e, fn) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    };

    useEffect(() => {
        loadRecommendations();
    }, []);

    const loadRecommendations = async () => {
        try {
            const data = await fetchRecommendations();
            setRecommendations(data);
        } catch (err) {
            console.error('Failed to load recommendations');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (product) => {
        if (!user) { navigate('/login'); return; }
        setAddingToCartId(product.id);
        try {
            await addToCart(product.id, 1);
            refreshCart();
            setCartSuccess(product.id);
        } catch (err) {
            alert(err.response?.data?.error || err.message);
        } finally {
            setAddingToCartId(null);
        }
    };

    const handleBuyNow = (product) => {
        if (!user) { navigate('/login'); return; }
        navigate('/checkout', { state: { product, quantity: 1 } });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Hero */}
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-10 px-4">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-2">⭐ Recommended for You</h1>
                    <p className="text-white/80">Personalized product recommendations based on your browsing and purchase history</p>
                </div>
            </section>

            {/* How it works */}
            <section className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                    <div
                        onClick={goToPopular}
                        onKeyDown={(e) => handleKeyPress(e, goToPopular)}
                        role="button"
                        tabIndex={0}
                        aria-label="View popular products"
                        className="bg-white rounded-xl p-5 shadow-sm border border-orange-100 cursor-pointer hover:shadow-md focus:outline-none"
                    >
                        <div className="text-3xl mb-3">🔥</div>
                        <h3 className="font-bold text-gray-800 mb-1">Popular Products</h3>
                        <p className="text-sm text-gray-500">Trending products other customers love</p>
                    </div>
                    <div
                        onClick={goToPurchaseHistory}
                        onKeyDown={(e) => handleKeyPress(e, goToPurchaseHistory)}
                        role="button"
                        tabIndex={0}
                        aria-label="View products from your purchase history"
                        className="bg-white rounded-xl p-5 shadow-sm border border-blue-100 cursor-pointer hover:shadow-md focus:outline-none"
                    >
                        <div className="text-3xl mb-3">📈</div>
                        <h3 className="font-bold text-gray-800 mb-1">Purchase History</h3>
                        <p className="text-sm text-gray-500">Products from categories you've bought before</p>
                    </div>
                    <div
                        onClick={goToComplementary}
                        onKeyDown={(e) => handleKeyPress(e, goToComplementary)}
                        role="button"
                        tabIndex={0}
                        aria-label="View complementary items"
                        className="bg-white rounded-xl p-5 shadow-sm border border-purple-100 cursor-pointer hover:shadow-md focus:outline-none"
                    >
                        <div className="text-3xl mb-3">🔗</div>
                        <h3 className="font-bold text-gray-800 mb-1">Complementary Items</h3>
                        <p className="text-sm text-gray-500">Products from categories you haven't explored yet</p>
                    </div>
                    
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {/* Recommendations Grid */}
                {!loading && (
                    <>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">
                            {recommendations.length > 0
                                ? `${recommendations.length} Products Recommended for You`
                                : 'No Recommendations Yet'}
                        </h2>

                        {recommendations.length === 0 ? (
                            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                                <div className="text-6xl mb-4">🛍️</div>
                                <h3 className="text-xl font-bold text-gray-700 mb-2">Start Shopping to Get Recommendations</h3>
                                <p className="text-gray-500 mb-6">Browse products, add items to cart, or make purchases to get personalized suggestions.</p>
                                <button
                                    onClick={() => navigate('/products')}
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                                >
                                    Browse Products
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {recommendations.map((product) => (
                                    <div key={product.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group">
                                        <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-5xl relative">
                                            {product.imageUrl ? (
                                                <img src={product.imageUrl} alt={product.name} className="max-h-full object-contain" />
                                            ) : (
                                                <>
                                                    {product.type === 'GROCERY' && '🥬'}
                                                    {product.type === 'MEDICINE' && '💊'}
                                                    {product.type === 'PET_CARE' && '🐕'}
                                                    {product.type === 'BABY_CARE' && '👶'}
                                                    {product.type === 'PERSONAL_CARE' && '🧴'}
                                                    {product.type === 'HOME_CARE' && '🏠'}
                                                    {product.type === 'SNACK' && '🍿'}
                                                    {product.type === 'BEVERAGE' && '🥤'}
                                                    {!['GROCERY', 'MEDICINE', 'PET_CARE', 'BABY_CARE', 'PERSONAL_CARE', 'HOME_CARE', 'SNACK', 'BEVERAGE'].includes(product.type) && '📦'}
                                                </>
                                            )}
                                            {product.reason && (
                                                <span className="absolute top-2 left-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                                                    {product.reason}
                                                </span>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-bold text-lg text-gray-800 mb-1 line-clamp-1">{product.name}</h3>
                                            <p className="text-xs text-gray-500 mb-1">{product.categoryName || 'Category'}</p>
                                            <p className="text-sm text-gray-500 mb-3 line-clamp-2">{product.description}</p>
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-2xl font-bold text-purple-600">Rs.{product.price}</span>
                                            </div>
                                            <div className="space-y-1.5">
                                                {cartSuccess === product.id ? (
                                                    <button
                                                        onClick={() => navigate('/cart')}
                                                        className="w-full py-2 rounded-lg font-semibold transition-all border-2 border-green-500 text-green-600 bg-green-50 hover:bg-green-100"
                                                    >
                                                        🛒 Go to Cart
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleAddToCart(product)}
                                                        disabled={addingToCartId === product.id}
                                                        className="w-full py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50"
                                                    >
                                                        {addingToCartId === product.id ? '...' : '🛒 Add to Cart'}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleBuyNow(product)}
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
                    </>
                )}
            </section>
        </div>
    );
}

export default Recommendations;
