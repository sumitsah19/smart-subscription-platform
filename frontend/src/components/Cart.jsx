import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { getCart, removeFromCart, updateCartItem, getCurrentUser } from '../services/api';
import { useCart } from '../contexts/CartContext';

const Cart = () => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const navigate = useNavigate();
    const user = getCurrentUser();
    const { refreshCart } = useCart();

    const loadCart = async () => {
        try {
            setLoading(true);
            const data = await getCart();
            setCart(data);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        loadCart();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleQuantityChange = async (itemId, newQty) => {
        if (newQty < 1) return;
        setUpdatingId(itemId);
        try {
            const updated = await updateCartItem(itemId, newQty);
            setCart(updated);
            refreshCart();
        } catch (err) {
            alert(err.response?.data?.error || err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRemove = async (itemId) => {
        setUpdatingId(itemId);
        try {
            await removeFromCart(itemId);
            await loadCart();
            refreshCart();
        } catch (err) {
            alert(err.response?.data?.error || err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleCheckout = () => {
        if (!cart?.items?.length) return;
        navigate('/checkout', {
            state: {
                cartItems: cart.items,
                cartSubtotal: cart.subtotal,
                totalItems: cart.totalItems,
                totalQuantity: cart.totalQuantity,
            },
        });
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">🛒 Your Cart</h1>

                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {!loading && !error && cart && (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Cart Items */}
                        <div className="flex-1">
                            {cart.items.length === 0 ? (
                                <div className="bg-white rounded-xl shadow-sm p-16 text-center">
                                    <span className="text-7xl mb-4 block">🛒</span>
                                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h3>
                                    <p className="text-gray-500 mb-6">Add products to get started</p>
                                    <button
                                        onClick={() => navigate('/products')}
                                        className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700"
                                    >
                                        Browse Products
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {cart.items.map(item => (
                                        <div key={item.itemId} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
                                            {/* Product image */}
                                            <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                {item.imageUrl ? (
                                                    <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                                                ) : (
                                                    <span className="text-3xl">📦</span>
                                                )}
                                            </div>

                                            {/* Product info */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-gray-800 truncate">{item.productName}</h3>
                                                <p className="text-sm text-gray-400">{item.category}</p>
                                                {item.unitPrice !== item.priceSnapshot && (
                                                    <p className="text-xs text-orange-500">
                                                        Price changed (cart price: Rs.{item.priceSnapshot})
                                                    </p>
                                                )}
                                                {item.availableStock < item.quantity && (
                                                    <p className="text-xs text-red-500">
                                                        Only {item.availableStock} left in stock!
                                                    </p>
                                                )}
                                            </div>

                                            {/* Quantity controls */}
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleQuantityChange(item.itemId, item.quantity - 1)}
                                                    disabled={updatingId === item.itemId || item.quantity <= 1}
                                                    className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 disabled:opacity-40 transition-colors"
                                                >
                                                    −
                                                </button>
                                                <span className="w-8 text-center font-semibold text-gray-800">
                                                    {updatingId === item.itemId ? '...' : item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => handleQuantityChange(item.itemId, item.quantity + 1)}
                                                    disabled={updatingId === item.itemId || item.quantity >= item.availableStock}
                                                    className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 disabled:opacity-40 transition-colors"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            {/* Line total */}
                                            <div className="text-right w-28">
                                                <p className="font-bold text-gray-800">Rs.{item.lineTotal}</p>
                                                <p className="text-xs text-gray-400">Rs.{item.priceSnapshot} × {item.quantity}</p>
                                            </div>

                                            {/* Remove */}
                                            <button
                                                onClick={() => handleRemove(item.itemId)}
                                                disabled={updatingId === item.itemId}
                                                className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40 text-xl"
                                                title="Remove item"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Order Summary */}
                        {cart.items.length > 0 && (
                            <div className="lg:w-80">
                                <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                                    <h2 className="text-xl font-bold text-gray-800 mb-5">Order Summary</h2>

                                    <div className="space-y-3 mb-5">
                                        <div className="flex justify-between text-gray-600">
                                            <span>Items ({cart.totalItems})</span>
                                            <span>{cart.totalQuantity} units</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="font-semibold text-gray-800">Subtotal</span>
                                            <span className="font-bold text-gray-800 text-lg">Rs.{cart.subtotal}</span>
                                        </div>
                                        <div className="flex justify-between text-green-600 text-sm">
                                            <span>Delivery</span>
                                            <span>Free</span>
                                        </div>
                                    </div>

                                    <div className="border-t pt-4 mb-5">
                                        <div className="flex justify-between text-lg font-bold">
                                            <span>Total</span>
                                            <span className="text-purple-700">Rs.{cart.subtotal}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCheckout}
                                        disabled={cart.items.length === 0}
                                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 text-lg"
                                    >
                                        Checkout · Rs.{cart.subtotal}
                                    </button>

                                    <button
                                        onClick={() => navigate('/products')}
                                        className="w-full mt-3 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                                    >
                                        Continue Shopping
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
