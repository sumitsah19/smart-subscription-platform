import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { buyNow, checkoutCart, initiateUpiPayment, getPaymentStatus, getCurrentUser } from '../services/api';
import { useCart } from '../contexts/CartContext';
import Navbar from './Navbar';

const Checkout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getCurrentUser();
    const { refreshCart } = useCart();

    // Support two modes: single product (Buy Now) or cart checkout
    const product = location.state?.product;
    const quantity = location.state?.quantity || 1;
    const cartItems = location.state?.cartItems;
    const cartSubtotal = location.state?.cartSubtotal;
    const totalItems = location.state?.totalItems;
    const totalQuantity = location.state?.totalQuantity;
    const isCartMode = !!cartItems;

    const [paymentMethod, setPaymentMethod] = useState('');
    const [upiId, setUpiId] = useState('');
    const [upiError, setUpiError] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
    const [addressError, setAddressError] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderResult, setOrderResult] = useState(null);

    // UPI flow state
    const [upiPending, setUpiPending] = useState(false);
    const [, setUpiPaymentId] = useState(null);
    const [upiCollectRef, setUpiCollectRef] = useState('');
    const [upiCountdown, setUpiCountdown] = useState(0);
    const [upiFailed, setUpiFailed] = useState(false);
    const pollRef = useRef(null);
    const countdownRef = useRef(null);

    // Cleanup polling on unmount
    useEffect(() => {
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
            if (countdownRef.current) clearInterval(countdownRef.current);
        };
    }, []);

    // Poll UPI payment status
    const startPolling = useCallback((paymentId) => {
        const POLL_INTERVAL = 2000;
        const MAX_WAIT = 120; // seconds
        setUpiCountdown(MAX_WAIT);

        // Countdown timer
        countdownRef.current = setInterval(() => {
            setUpiCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(countdownRef.current);
                    clearInterval(pollRef.current);
                    setUpiFailed(true);
                    setUpiPending(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // Status polling
        pollRef.current = setInterval(async () => {
            try {
                const status = await getPaymentStatus(paymentId);
                if (status.status === 'SUCCESS') {
                    clearInterval(pollRef.current);
                    clearInterval(countdownRef.current);
                    setUpiPending(false);

                    // Build order result
                    if (status.cartResults) {
                        setOrderResult({
                            cartResults: status.cartResults,
                            paymentMethod: `UPI (${upiId.trim()})`,
                        });
                    } else if (status.orderResult) {
                        setOrderResult({
                            ...status.orderResult,
                            paymentMethod: `UPI (${upiId.trim()})`,
                        });
                    }
                    setOrderPlaced(true);
                    refreshCart();
                } else if (status.status === 'FAILED') {
                    clearInterval(pollRef.current);
                    clearInterval(countdownRef.current);
                    setUpiPending(false);
                    setUpiFailed(true);
                }
            } catch {
                // keep polling on network errors
            }
        }, POLL_INTERVAL);
    }, [upiId, refreshCart]);

    if (!product && !isCartMode) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                    <span className="text-6xl block mb-4">🛒</span>
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">No product selected</h2>
                    <p className="text-gray-500 mb-6">Go back and select a product to buy.</p>
                    <button onClick={() => navigate('/products')} className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                        Browse Products
                    </button>
                </div>
            </div>
        );
    }

    const totalPrice = isCartMode
        ? parseFloat(cartSubtotal).toFixed(2)
        : (product.price * quantity).toFixed(2);

    const handlePlaceOrder = async () => {
        if (!paymentMethod) {
            alert('Please select a payment method');
            return;
        }
        if (!deliveryAddress.trim()) {
            setAddressError(true);
            setTimeout(() => setAddressError(false), 8000);
            return;
        }
        // Validate UPI ID if UPI selected
        if (paymentMethod === 'upi') {
            const upiRegex = /^[\w.]+@[\w.]+$/;
            if (!upiId.trim() || !upiRegex.test(upiId.trim())) {
                setUpiError('Enter a valid UPI ID (e.g. name@upi)');
                return;
            }
        }

        setProcessing(true);
        setUpiFailed(false);

        try {
            if (paymentMethod === 'upi') {
                // ─── Real UPI flow: initiate → poll → confirm ──────────────
                const upiResult = await initiateUpiPayment({
                    productId: isCartMode ? null : product.id,
                    quantity: isCartMode ? null : quantity,
                    deliveryAddress,
                    upiId: upiId.trim(),
                    cartCheckout: isCartMode,
                });
                setUpiPaymentId(upiResult.paymentId);
                setUpiCollectRef(upiResult.collectRef);
                setUpiPending(true);
                setProcessing(false);
                startPolling(upiResult.paymentId);
                return; // don't fall through — waiting screen takes over
            }

            // ─── Non-UPI: instant processing (COD / Card / Net Banking) ──
            if (isCartMode) {
                const results = await checkoutCart(deliveryAddress, paymentMethod, null);
                setOrderResult({ cartResults: results, paymentMethod });
            } else {
                const result = await buyNow(product.id, quantity, deliveryAddress, paymentMethod, null);
                setOrderResult({ ...result, paymentMethod });
            }
            setOrderPlaced(true);
            refreshCart();
        } catch (err) {
            alert(err.response?.data?.error || err.message);
        } finally {
            setProcessing(false);
        }
    };

    // ─── UPI: Waiting for approval screen ──────────────────────────────────────
    if (upiPending) {
        const minutes = Math.floor(upiCountdown / 60);
        const seconds = upiCountdown % 60;
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-md mx-auto px-4 py-16">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        {/* Animated UPI icon */}
                        <div className="relative w-24 h-24 mx-auto mb-6">
                            <div className="absolute inset-0 rounded-full bg-purple-100 animate-ping opacity-30"></div>
                            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                                <span className="text-4xl">📱</span>
                            </div>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Waiting for UPI Approval</h1>
                        <p className="text-gray-500 mb-1">
                            A collect request has been sent to
                        </p>
                        <p className="font-mono font-bold text-purple-700 text-lg mb-4">{upiId}</p>

                        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Amount</span>
                                <span className="font-bold text-gray-800">Rs.{totalPrice}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Ref</span>
                                <span className="font-mono text-xs text-gray-600">{upiCollectRef}</span>
                            </div>
                        </div>

                        {/* Countdown */}
                        <div className="mb-6">
                            <div className="text-3xl font-mono font-bold text-gray-800">
                                {minutes}:{seconds.toString().padStart(2, '0')}
                            </div>
                            <p className="text-xs text-gray-400 mt-1">Time remaining to approve</p>
                            {/* Progress bar */}
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3">
                                <div
                                    className="bg-purple-600 h-1.5 rounded-full transition-all duration-1000"
                                    style={{ width: `${(upiCountdown / 120) * 100}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
                            <p className="font-medium mb-1">📋 Steps to complete:</p>
                            <ol className="text-left space-y-1 pl-4 list-decimal">
                                <li>Open your UPI app (GPay, PhonePe, Paytm)</li>
                                <li>Check pending collect requests</li>
                                <li>Approve the payment of Rs.{totalPrice}</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ─── UPI: Payment failed screen ────────────────────────────────────────────
    if (upiFailed) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-md mx-auto px-4 py-16">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">❌</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h1>
                        <p className="text-gray-500 mb-6">
                            The UPI payment was not approved or timed out.
                            No money has been deducted.
                        </p>

                        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">UPI ID</span>
                                <span className="font-mono text-gray-700">{upiId}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Ref</span>
                                <span className="font-mono text-xs text-gray-600">{upiCollectRef}</span>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => {
                                    setUpiFailed(false);
                                    setUpiPaymentId(null);
                                    setUpiCollectRef('');
                                }}
                                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => navigate('/products')}
                                className="px-6 py-2.5 border-2 border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (orderPlaced && orderResult) {
        // Cart mode success
        if (isCartMode && orderResult.cartResults) {
            return (
                <div className="min-h-screen bg-gray-50">
                    <Navbar />
                    <div className="max-w-2xl mx-auto px-4 py-12">
                        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-4xl">✅</span>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">Orders Placed!</h1>
                            <p className="text-gray-500 mb-6">Thank you for your purchase</p>

                            <div className="space-y-3 mb-6">
                                {orderResult.cartResults.map((r, i) => (
                                    <div key={i} className="bg-gray-50 rounded-xl p-4 flex items-center justify-between text-left">
                                        <div>
                                            <p className="font-semibold text-gray-800">{r.productName}</p>
                                            <p className="text-sm text-gray-500">Order #{r.orderNumber} · Qty: {r.quantity}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-green-600">Rs.{r.totalAmount}</p>
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                                r.paymentStatus === 'SUCCESS'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {r.paymentStatus === 'SUCCESS' ? '✓ Paid' : '⏳ Pending'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 mb-6">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Payment</span>
                                    <span className="font-semibold text-gray-800">{orderResult.paymentMethod}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Delivery</span>
                                    <span className="font-semibold text-gray-800 text-right max-w-[200px]">{deliveryAddress}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => navigate('/orders')}
                                    className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                                >
                                    View Orders
                                </button>
                                <button
                                    onClick={() => navigate('/products')}
                                    className="px-6 py-2.5 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // Single product success
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-2xl mx-auto px-4 py-12">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">✅</span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Order Placed!</h1>
                        <p className="text-gray-500 mb-6">Thank you for your purchase</p>

                        <div className="bg-gray-50 rounded-xl p-6 text-left space-y-3 mb-6">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Order Number</span>
                                <span className="font-semibold text-gray-800">#{orderResult.orderNumber}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Product</span>
                                <span className="font-semibold text-gray-800">{product.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Quantity</span>
                                <span className="font-semibold text-gray-800">{quantity}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Total</span>
                                <span className="font-bold text-green-600">Rs.{totalPrice}</span>
                            </div>
                            <hr />
                            <div className="flex justify-between">
                                <span className="text-gray-500">Payment</span>
                                <span className="font-semibold text-gray-800">{orderResult.paymentMethod}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Status</span>
                                <span className="font-semibold text-orange-500">{orderResult.paymentStatus || 'Pending'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Delivery</span>
                                <span className="font-semibold text-gray-800 text-right max-w-[200px]">{deliveryAddress}</span>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => navigate('/orders')}
                                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                            >
                                View Orders
                            </button>
                            <button
                                onClick={() => navigate('/products')}
                                className="px-6 py-2.5 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const paymentOptions = [
        {
            id: 'cod',
            label: 'Cash on Delivery',
            icon: '💵',
            desc: 'Pay when your order arrives',
        },
        {
            id: 'upi',
            label: 'UPI',
            icon: '📱',
            desc: 'Google Pay, PhonePe, Paytm, etc.',
        },
        {
            id: 'card',
            label: 'Credit / Debit Card',
            icon: '💳',
            desc: 'Visa, Mastercard, Rupay',
        },
        {
            id: 'netbanking',
            label: 'Net Banking',
            icon: '🏦',
            desc: 'All major banks supported',
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">
                        ← Back
                    </button>
                    <h1 className="text-3xl font-bold text-gray-800">Checkout</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left - Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Delivery Address */}
                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                📍 Delivery Address
                            </h2>
                            <textarea
                                value={deliveryAddress}
                                onChange={(e) => {
                                    setDeliveryAddress(e.target.value);
                                    if (addressError) setAddressError(false);
                                }}
                                placeholder="Enter your full delivery address..."
                                rows={3}
                                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none transition-colors ${
                                    addressError
                                        ? 'border-red-500 ring-2 ring-red-200 animate-shake'
                                        : 'border-gray-300 focus:ring-purple-500'
                                }`}
                            />
                            {addressError && (
                                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                                    <span>⚠</span> Please enter a delivery address
                                </p>
                            )}
                        </div>

                        {/* Payment Method */}
                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                💰 Payment Method
                            </h2>
                            <div className="space-y-3">
                                {paymentOptions.map((option) => (
                                    <div key={option.id}>
                                        <label
                                            className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                                paymentMethod === option.id
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment"
                                                value={option.id}
                                                checked={paymentMethod === option.id}
                                                onChange={() => {
                                                    setPaymentMethod(option.id);
                                                    setUpiError('');
                                                }}
                                                className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                                            />
                                            <span className="text-2xl">{option.icon}</span>
                                            <div>
                                                <div className="font-semibold text-gray-800">{option.label}</div>
                                                <div className="text-sm text-gray-500">{option.desc}</div>
                                            </div>
                                            {paymentMethod === option.id && (
                                                <span className="ml-auto text-purple-600 font-bold">✓</span>
                                            )}
                                        </label>

                                        {/* UPI ID input — shown when UPI is selected */}
                                        {option.id === 'upi' && paymentMethod === 'upi' && (
                                            <div className="mt-3 ml-12 mr-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                                                <input
                                                    type="text"
                                                    value={upiId}
                                                    onChange={(e) => {
                                                        setUpiId(e.target.value);
                                                        if (upiError) setUpiError('');
                                                    }}
                                                    placeholder="yourname@upi"
                                                    className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                                                        upiError
                                                            ? 'border-red-500 ring-2 ring-red-200 animate-shake'
                                                            : 'border-gray-300 focus:ring-purple-500'
                                                    }`}
                                                />
                                                {upiError && (
                                                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                        <span>⚠</span> {upiError}
                                                    </p>
                                                )}
                                                <p className="text-xs text-gray-400 mt-1">e.g. name@okaxis, phone@ybl, user@paytm</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right - Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                            <h2 className="text-lg font-bold text-gray-800 mb-4">Order Summary</h2>

                            {isCartMode ? (
                                <>
                                    <div className="space-y-3 mb-4 pb-4 border-b max-h-64 overflow-y-auto">
                                        {cartItems.map((item) => (
                                            <div key={item.itemId} className="flex gap-3">
                                                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    {item.imageUrl ? (
                                                        <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                                                    ) : (
                                                        <span className="text-lg">📦</span>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-medium text-gray-800 text-sm truncate">{item.productName}</h3>
                                                    <p className="text-xs text-gray-500">Rs.{item.priceSnapshot} × {item.quantity}</p>
                                                </div>
                                                <span className="font-semibold text-gray-800 text-sm">Rs.{item.lineTotal}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-2 mb-4 pb-4 border-b">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Items</span>
                                            <span className="text-gray-700">{totalItems} items ({totalQuantity} units)</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Delivery</span>
                                            <span className="text-green-600 font-medium">Free</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex gap-4 mb-4 pb-4 border-b">
                                        <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                            {product.imageUrl ? (
                                                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                                            ) : (
                                                <span className="text-2xl">📦</span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-800 truncate">{product.name}</h3>
                                            <p className="text-sm text-gray-500">{product.categoryName}</p>
                                            <p className="text-sm text-gray-500">Qty: {quantity}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4 pb-4 border-b">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Price</span>
                                            <span className="text-gray-700">Rs.{product.price}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Quantity</span>
                                            <span className="text-gray-700">{quantity}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Delivery</span>
                                            <span className="text-green-600 font-medium">Free</span>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="flex justify-between mb-6">
                                <span className="text-lg font-bold text-gray-800">Total</span>
                                <span className="text-lg font-bold text-green-600">Rs.{totalPrice}</span>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={processing || !paymentMethod}
                                className={`w-full py-3 rounded-xl font-bold text-white text-lg transition-all ${
                                    processing || !paymentMethod
                                        ? 'bg-gray-300 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl'
                                }`}
                            >
                                {processing ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Processing...
                                    </span>
                                ) : (
                                    `Place Order • Rs.${totalPrice}`
                                )}
                            </button>

                            {!paymentMethod && (
                                <p className="text-center text-sm text-red-400 mt-2">Select a payment method to continue</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
