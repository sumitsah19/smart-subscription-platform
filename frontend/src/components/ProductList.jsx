import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchProducts, fetchTopSellingProducts, fetchDiscountedProducts, createSubscription, getCurrentUser, addToCart, fetchRecommendations } from '../services/api';
import Navbar from './Navbar';
import { useCart } from '../contexts/CartContext';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const user = getCurrentUser();

    const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedType, setSelectedType] = useState('all');
    const [sortBy, setSortBy] = useState('name');
    const [subscribingId, setSubscribingId] = useState(null);
    const [subscribeSuccess, setSubscribeSuccess] = useState(null);
    const [addingToCartId, setAddingToCartId] = useState(null);
    const [cartSuccess, setCartSuccess] = useState(null);
    const { refreshCart } = useCart();

    useEffect(() => {
        const getProducts = async () => {
            try {
                const filter = searchParams.get('filter');
                let data = [];
                if (filter === 'popular') {
                    // Use recommendation API for popular products to avoid relying
                    // on multiple endpoints and better reflect personalized picks.
                    try {
                        const recs = await fetchRecommendations();
                        data = recs || [];
                    } catch (recErr) {
                        // Fallback to combining top-selling + discounted if recommendations fail
                        const top = await fetchTopSellingProducts(24);
                        const disc = await fetchDiscountedProducts();
                        const map = new Map();
                        top.forEach(p => map.set(p.id, p));
                        disc.forEach(p => { if (!map.has(p.id)) map.set(p.id, p); });
                        data = Array.from(map.values());
                    }
                } else if (filter === 'discount') {
                    data = await fetchDiscountedProducts();
                } else {
                    data = await fetchProducts();
                }
                setProducts(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        getProducts();
    }, [searchParams]);

    useEffect(() => {
        const search = searchParams.get('search');
        if (search) setSearchQuery(search);
    }, [searchParams]);

    const categories = [...new Set(products.map(p => p.categoryName))].filter(Boolean).sort();
    const types = [...new Set(products.map(p => p.type))].filter(Boolean).sort();

    const filtered = products
        .filter(p => {
            const q = searchQuery.toLowerCase();
            return !q || p.name.toLowerCase().includes(q) || 
                   (p.description && p.description.toLowerCase().includes(q)) ||
                   (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
                   (p.type && p.type.toLowerCase().includes(q));
        })
        .filter(p => selectedCategory === 'all' || p.categoryName === selectedCategory)
        .filter(p => selectedType === 'all' || p.type === selectedType)
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'price-low') return a.price - b.price;
            if (sortBy === 'price-high') return b.price - a.price;
            return 0;
        });

    const handleSubscribe = async (product) => {
        if (!user) { navigate('/login'); return; }
        setSubscribingId(product.id);
        try {
            await createSubscription({ productId: product.id, quantity: 1, frequencyDays: 30 });
            setSubscribeSuccess(product.id);
            setTimeout(() => setSubscribeSuccess(null), 3000);
        } catch (err) {
            alert('Failed to subscribe: ' + (err.response?.data?.message || err.message));
        } finally {
            setSubscribingId(null);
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
            {user && <Navbar />}
            {!user && (
                <header className="bg-white shadow-sm sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent cursor-pointer" onClick={() => navigate('/')}>
                            🛒 mahinatpurbazzar
                        </h1>
                        <button onClick={() => navigate('/login')} className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700">
                            Login
                        </button>
                    </div>
                </header>
            )}

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">All Products</h1>
                    <p className="text-gray-500">{filtered.length} products found</p>
                </div>

                {/* Search & Filters */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <span className="absolute left-3 top-3.5 text-gray-400">🔍</span>
                        </div>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                        >
                            <option value="all">All Categories</option>
                            {categories.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                        >
                            <option value="all">All Types</option>
                            {types.map(t => (
                                <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                            ))}
                        </select>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                        >
                            <option value="name">Sort by Name</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>
                    </div>
                    {(searchQuery || selectedCategory !== 'all' || selectedType !== 'all') && (
                        <button
                            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedType('all'); }}
                            className="mt-3 text-sm text-purple-600 hover:text-purple-800 font-medium"
                        >
                            Clear all filters
                        </button>
                    )}
                </div>

                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
                        Error loading products: {error}
                    </div>
                )}

                {!loading && !error && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filtered.map(product => (
                            <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden group">
                                <div className="h-40 bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                                    {product.imageUrl ? (
                                        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="text-6xl opacity-50">📦</span>
                                    )}
                                </div>
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors line-clamp-1">{product.name}</h3>
                                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full whitespace-nowrap ml-2">
                                            {product.type?.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">{product.description}</p>
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-xl font-bold text-gray-800">Rs.{product.price}</span>
                                        <span className="text-xs text-gray-400">{product.categoryName}</span>
                                    </div>
                                    {product.stockQuantity > 0 ? (
                                        <div className="space-y-2">
                                            {/* Add to Cart */}
                                            {cartSuccess === product.id ? (
                                                <button
                                                    onClick={() => navigate('/cart')}
                                                    className="w-full py-2 rounded-lg font-medium transition-all text-sm border-2 border-green-500 text-green-600 bg-green-50 hover:bg-green-100"
                                                >
                                                    🛒 Go to Cart
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleAddToCart(product)}
                                                    disabled={addingToCartId === product.id}
                                                    className="w-full py-2 rounded-lg font-medium transition-all text-sm border-2 border-purple-500 text-purple-600 hover:bg-purple-50 disabled:opacity-50"
                                                >
                                                    {addingToCartId === product.id ? '...' : '🛒 Add to Cart'}
                                                </button>
                                            )}
                                            {/* Buy Now */}
                                            <button
                                                onClick={() => handleBuyNow(product)}
                                                className="w-full py-2 rounded-lg font-medium text-sm bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 transition-all"
                                            >
                                                ⚡ Buy Now
                                            </button>
                                            {/* Subscribe */}
                                            <button
                                                onClick={() => handleSubscribe(product)}
                                                disabled={subscribingId === product.id}
                                                className={`w-full py-2 rounded-lg font-medium transition-all text-sm ${
                                                    subscribeSuccess === product.id
                                                        ? 'bg-green-500 text-white'
                                                        : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
                                                } disabled:opacity-50`}
                                            >
                                                {subscribingId === product.id ? 'Subscribing...' : 
                                                 subscribeSuccess === product.id ? '✓ Subscribed!' : '🔄 Subscribe Monthly'}
                                            </button>
                                        </div>
                                    ) : (
                                        <button disabled className="w-full py-2.5 rounded-lg font-medium bg-gray-200 text-gray-500 text-sm cursor-not-allowed">
                                            Out of Stock
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <div className="text-center py-20">
                        <span className="text-6xl mb-4 block">🔍</span>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
                        <p className="text-gray-500">Try adjusting your search or filters</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductList;