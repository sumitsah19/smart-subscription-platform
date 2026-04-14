import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProducts, addToCart, getCurrentUser } from '../services/api';
import { useCart } from '../contexts/CartContext';
import Navbar from './Navbar';

const categorySubcategories = {
    groceries: {
        color: 'bg-green-50',
        btnColor: 'bg-green-500 hover:bg-green-600',
            subcategories: [
            { title: 'Grains & Staples', icon: '🌾', type: 'GROCERY', keywords: ['rice', 'flour', 'wheat', 'dal', 'lentil', 'oats', 'cereal', 'atta'] },
            { title: 'Dairy & Eggs', icon: '🥛', type: 'GROCERY', keywords: ['milk', 'eggs', 'cheese', 'butter', 'yogurt', 'curd', 'paneer'] },
            { title: 'Home Made', icon: '🏡', type: 'GROCERY', keywords: ['homemade', 'home-made', 'handmade', 'artisan'] },
            { title: 'Bakery', icon: '🍞', type: 'GROCERY', keywords: ['bread', 'cake', 'biscuit', 'cookie', 'muffin', 'toast'] },
            
        ],
    },
    medicines: {
        color: 'bg-blue-50',
        btnColor: 'bg-blue-500 hover:bg-blue-600',
        subcategories: [
            { title: 'Vitamins & Supplements', icon: '💊', type: 'MEDICINE', keywords: ['vitamin', 'multivitamin', 'supplement', 'immunity'] },
            { title: 'Pain Relief', icon: '🩹', type: 'MEDICINE', keywords: ['pain', 'relief', 'gel', 'balm'] },
            { title: 'General Health', icon: '🏥', type: 'MEDICINE', keywords: ['health', 'medicine', 'tablet'] },
        ],
    },
    supplies: {
        color: 'bg-yellow-50',
        btnColor: 'bg-yellow-500 hover:bg-yellow-600',
        subcategories: [
            { title: 'Cleaning', icon: '🧹', type: 'SUPPLIES', keywords: ['dish', 'wash', 'cleaner', 'detergent'] },
            { title: 'Paper & Tissue', icon: '🧻', type: 'SUPPLIES', keywords: ['toilet', 'paper', 'tissue', 'napkin'] },
            { title: 'Hand & Body Wash', icon: '🧴', type: 'SUPPLIES', keywords: ['soap', 'hand', 'sanitizer'] },
        ],
    },
    'beauty-personal-care': {
        color: 'bg-pink-50',
        btnColor: 'bg-pink-500 hover:bg-pink-600',
        subcategories: [
            { title: 'Beauty', icon: '💄', type: 'BEAUTY' },
            { title: 'Bath & body', icon: '🧼', type: 'BATH_BODY' },
            { title: 'Hair care', icon: '💇‍♀️', type: 'HAIR_CARE' },
            { title: 'Fragrances', icon: '🌸', type: 'FRAGRANCE' },
        ],
    },
    'pet-care': {
        color: 'bg-amber-50',
        btnColor: 'bg-amber-500 hover:bg-amber-600',
        subcategories: [
            { title: 'Dog Food', icon: '🐕', type: 'PET_CARE', keywords: ['dog', 'puppy'] },
            { title: 'Cat Food', icon: '🐈', type: 'PET_CARE', keywords: ['cat', 'kitten'] },
            { title: 'Pet Accessories', icon: '🦴', type: 'PET_CARE', keywords: ['toy', 'collar', 'leash', 'accessory', 'bed'] },
            { title: 'Pet Health', icon: '💉', type: 'PET_CARE', keywords: ['health', 'supplement', 'vitamin', 'shampoo', 'grooming'] },
        ],
    },
    'baby-care': {
        color: 'bg-rose-50',
        btnColor: 'bg-rose-500 hover:bg-rose-600',
        subcategories: [
            { title: 'Diapers & Wipes', icon: '🧷', type: 'BABY_CARE', keywords: ['diaper', 'wipe', 'nappy'] },
            { title: 'Baby Food', icon: '🍼', type: 'BABY_CARE', keywords: ['food', 'formula', 'cereal', 'milk'] },
            { title: 'Baby Skin Care', icon: '🧴', type: 'BABY_CARE', keywords: ['lotion', 'cream', 'oil', 'powder', 'soap', 'wash'] },
            { title: 'Baby Accessories', icon: '👶', type: 'BABY_CARE', keywords: ['bottle', 'pacifier', 'toy', 'teether'] },
        ],
    },
    'personal-care': {
        color: 'bg-purple-50',
        btnColor: 'bg-purple-500 hover:bg-purple-600',
        subcategories: [
            { title: 'Oral Care', icon: '🪥', type: 'PERSONAL_CARE', keywords: ['toothpaste', 'toothbrush', 'mouthwash', 'oral', 'dental'] },
            { title: 'Skin Care', icon: '🧴', type: 'PERSONAL_CARE', keywords: ['face', 'cream', 'lotion', 'sunscreen', 'moisturizer'] },
            { title: 'Shaving & Grooming', icon: '🪒', type: 'PERSONAL_CARE', keywords: ['razor', 'shave', 'shaving', 'trimmer', 'grooming'] },
            { title: 'Deodorants', icon: '✨', type: 'PERSONAL_CARE', keywords: ['deodorant', 'antiperspirant', 'roll'] },
        ],
    },
    'home-care': {
        color: 'bg-indigo-50',
        btnColor: 'bg-indigo-500 hover:bg-indigo-600',
        subcategories: [
            { title: 'Floor Cleaners', icon: '🧹', type: 'HOME_CARE', keywords: ['floor', 'mop', 'cleaner'] },
            { title: 'Laundry', icon: '👕', type: 'HOME_CARE', keywords: ['detergent', 'laundry', 'fabric', 'softener', 'wash'] },
            { title: 'Kitchen Essentials', icon: '🍳', type: 'HOME_CARE', keywords: ['kitchen', 'dish', 'sponge', 'foil', 'wrap'] },
            { title: 'Air Fresheners', icon: '🌿', type: 'HOME_CARE', keywords: ['freshener', 'air', 'candle', 'incense'] },
        ],
    },
    snacks: {
        color: 'bg-orange-50',
        btnColor: 'bg-orange-500 hover:bg-orange-600',
        subcategories: [
            { title: 'Chips & Crisps', icon: '🍿', type: 'SNACK', keywords: ['chips', 'crisp', 'popcorn', 'nachos'] },
            { title: 'Nuts & Dry Fruits', icon: '🥜', type: 'SNACK', keywords: ['nut', 'almond', 'cashew', 'peanut', 'dry fruit', 'raisin'] },
            { title: 'Biscuits & Cookies', icon: '🍪', type: 'SNACK', keywords: ['biscuit', 'cookie', 'cracker', 'rusk'] },
            { title: 'Chocolates & Sweets', icon: '🍫', type: 'SNACK', keywords: ['chocolate', 'candy', 'sweet', 'toffee'] },
        ],
    },
    care: {
        color: 'bg-pink-50',
        btnColor: 'bg-pink-500 hover:bg-pink-600',
        subcategories: [
            { title: 'Pet Care', icon: '🐕', type: 'PET_CARE' },
            { title: 'Baby Care', icon: '👶', type: 'BABY_CARE' },
            { title: 'Personal Care', icon: '🧴', type: 'PERSONAL_CARE' },
        ],
    },
    beverages: {
        color: 'bg-red-50',
        btnColor: 'bg-red-500 hover:bg-red-600',
        subcategories: [
            { title: 'Tea & Coffee', icon: '☕', type: 'BEVERAGE', keywords: ['tea', 'coffee', 'green tea', 'herbal'] },
            { title: 'Juices', icon: '🧃', type: 'BEVERAGE', keywords: ['juice', 'smoothie', 'nectar'] },
            { title: 'Soft Drinks', icon: '🥤', type: 'BEVERAGE', keywords: ['soda', 'cola', 'soft drink', 'sparkling', 'carbonated'] },
            { title: 'Health Drinks', icon: '🥛', type: 'BEVERAGE', keywords: ['health', 'protein', 'energy', 'milk', 'shake'] },
        ],
    },
};

const CategoryPage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [addingToCartId, setAddingToCartId] = useState(null);
    const [cartSuccess, setCartSuccess] = useState(null);
    const { refreshCart } = useCart();
    const user = getCurrentUser();

    const title = slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Category';
    const categoryConfig = categorySubcategories[slug] || categorySubcategories['groceries'];
    const subcategories = categoryConfig.subcategories;
    const tileColor = categoryConfig.color;

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const data = await fetchProducts();
                if (mounted) setProducts(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error('Failed to fetch products', err);
                if (mounted) setProducts([]);
            } finally {
                if (mounted) setLoading(false);
            }
        };
        load();
        return () => { mounted = false; };
    }, []);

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
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-8 gap-4">
                    <h1 className="text-3xl font-bold text-gray-800 whitespace-nowrap">{title}</h1>
                    <div className="relative flex-1 max-w-md">
                        <input
                            type="text"
                            placeholder={`Search in ${title}...`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                    <button onClick={() => navigate('/')} className="text-sm text-gray-600 hover:underline whitespace-nowrap">Back to Home</button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mb-12">
                    {subcategories.map((sub, idx) => (
                        <div key={idx} className={`${tileColor} rounded-xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all cursor-pointer`} onClick={() => document.getElementById(`sub-${idx}`)?.scrollIntoView({ behavior: 'smooth' })}>
                            <div className="bg-white rounded-full w-28 h-28 flex items-center justify-center mb-4 shadow-inner">
                                <span className="text-4xl">{sub.icon}</span>
                            </div>
                            <div className="text-gray-800 font-semibold">{sub.title}</div>
                        </div>
                    ))}
                </div>

                {/* Products by Subcategory */}
                {loading ? (
                    <div className="text-center text-gray-600 py-8">Loading products...</div>
                ) : (
                    <div className="space-y-12">
                        {subcategories.map((sub, idx) => {
                            const categoryProducts = products.filter(p => {
                                // Filter by product type
                                if (p.type !== sub.type) return false;

                                // If subcategory has keywords, also filter by keyword match
                                if (sub.keywords && sub.keywords.length > 0) {
                                    const name = (p.name || '').toLowerCase();
                                    const desc = (p.description || '').toLowerCase();
                                    if (!sub.keywords.some(kw => name.includes(kw) || desc.includes(kw))) return false;
                                }

                                // Apply search filter
                                if (searchQuery) {
                                    const q = searchQuery.toLowerCase();
                                    const name = (p.name || '').toLowerCase();
                                    const desc = (p.description || '').toLowerCase();
                                    const cat = (p.categoryName || '').toLowerCase();
                                    if (!name.includes(q) && !desc.includes(q) && !cat.includes(q)) return false;
                                }

                                return true;
                            });

                            if (categoryProducts.length === 0) return null;

                            return (
                                <div key={idx} id={`sub-${idx}`} className="bg-white rounded-2xl p-6 shadow-sm">
                                    <div className="flex items-center mb-6">
                                        <span className="text-3xl mr-3">{sub.icon}</span>
                                        <h2 className="text-2xl font-bold text-gray-800">{sub.title}</h2>
                                        <span className="ml-3 text-sm text-gray-500">({categoryProducts.length} items)</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {categoryProducts.map(p => (
                                            <div key={p.id} className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-all">
                                                <div className="h-40 bg-white rounded-md mb-4 flex items-center justify-center">
                                                    {p.imageUrl ? (
                                                        <img src={p.imageUrl} alt={p.name} className="max-h-full object-contain" />
                                                    ) : (
                                                        <div className="text-4xl opacity-40">🛍️</div>
                                                    )}
                                                </div>
                                                <div className="font-semibold text-gray-800 mb-1 truncate">{p.name}</div>
                                                <div className="text-xs text-gray-500 mb-2 truncate">{(p.categoryName || p.category) || ''}</div>
                                                <div className="text-lg font-bold text-gray-800 mb-3">Rs.{(p.price || 0).toFixed(2)}</div>
                                                <div className="space-y-1.5">
                                                    {cartSuccess === p.id ? (
                                                        <button
                                                            onClick={() => navigate('/cart')}
                                                            className="w-full py-1.5 rounded-lg text-sm font-medium border-2 border-green-500 text-green-600 bg-green-50 hover:bg-green-100 transition-all"
                                                        >
                                                            🛒 Go to Cart
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleAddToCart(p)}
                                                            disabled={addingToCartId === p.id}
                                                            className="w-full py-1.5 rounded-lg text-sm font-medium border-2 border-purple-500 text-purple-600 hover:bg-purple-50 disabled:opacity-50 transition-all"
                                                        >
                                                            {addingToCartId === p.id ? '...' : '🛒 Add to Cart'}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleBuyNow(p)}
                                                        className="w-full py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 transition-all"
                                                    >
                                                        ⚡ Buy Now
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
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

export default CategoryPage;
