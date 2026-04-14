import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle 401/403 errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
};

export const forgotPassword = async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
};

export const resetPassword = async ({ token, newPassword }) => {
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const getCurrentUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

// Product APIs
export const fetchProducts = async () => {
    const response = await api.get('/products');
    return response.data;
};

export const fetchTopSellingProducts = async (limit = 12) => {
    const response = await api.get(`/products/top-selling?limit=${limit}`);
    return response.data;
};

export const fetchDiscountedProducts = async () => {
    const response = await api.get('/products/discounted');
    return response.data;
};

export const fetchProductById = async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
};

export const fetchProductsByCategory = async (categoryId) => {
    const response = await api.get(`/products/category/${categoryId}`);
    return response.data;
};

// Subscription APIs
export const fetchSubscriptions = async () => {
    const response = await api.get('/subscriptions');
    return response.data;
};

export const fetchActiveSubscriptions = async () => {
    const response = await api.get('/subscriptions/active');
    return response.data;
};

export const createSubscription = async (subscriptionData) => {
    const response = await api.post('/subscriptions', subscriptionData);
    return response.data;
};

export const createSubscriptionsBulk = async (subscriptions) => {
    const response = await api.post('/subscriptions/batch', subscriptions);
    return response.data;
};

export const pauseSubscription = async (subscriptionId) => {
    const response = await api.put(`/subscriptions/${subscriptionId}/pause`);
    return response.data;
};

export const resumeSubscription = async (subscriptionId) => {
    const response = await api.put(`/subscriptions/${subscriptionId}/resume`);
    return response.data;
};

export const cancelSubscription = async (subscriptionId) => {
    await api.delete(`/subscriptions/${subscriptionId}`);
};

// Order APIs
export const fetchOrders = async () => {
    const response = await api.get('/orders');
    return response.data;
};

export const fetchOrderById = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
};

export const fetchRecentOrders = async (days = 30) => {
    const response = await api.get(`/orders/recent?days=${days}`);
    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await api.put(`/orders/${orderId}/cancel`);
    return response.data;
};

// Recommendation APIs
export const fetchRecommendations = async () => {
    const response = await api.get('/recommendations');
    return response.data;
};

// Admin APIs
export const fetchAdminDashboard = async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
};

export const fetchFailedPayments = async () => {
    const response = await api.get('/admin/failed-payments');
    return response.data;
};

export const retryPayment = async (paymentId) => {
    const response = await api.post(`/admin/retry-payment/${paymentId}`);
    return response.data;
};

export const fetchAdminOrders = async () => {
    const response = await api.get('/admin/orders');
    return response.data;
};

export const fetchAdminOrderDetail = async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
    const response = await api.put(`/admin/orders/${orderId}/status`, { status });
    return response.data;
};

export const fetchAdminProducts = async () => {
    const response = await api.get('/admin/products');
    return response.data;
};

export const fetchLowStockProducts = async (threshold = 10) => {
    const response = await api.get(`/admin/products/low-stock?threshold=${threshold}`);
    return response.data;
};

export const addAdminProduct = async (productData) => {
    const response = await api.post('/admin/products', productData);
    return response.data;
};

export const deleteAdminProduct = async (productId) => {
    const response = await api.delete(`/admin/products/${productId}`);
    return response.data;
};

export const updateAdminProduct = async (productId, productData) => {
    const response = await api.put(`/admin/products/${productId}`, productData);
    return response.data;
};

// User Profile APIs
export const fetchProfile = async () => {
    const response = await api.get('/user/profile');
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await api.put('/user/profile', profileData);
    return response.data;
};

export const changePassword = async (currentPassword, newPassword) => {
    const response = await api.put('/user/change-password', { currentPassword, newPassword });
    return response.data;
};

// Search API
export const searchProducts = async (query) => {
    const response = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
    return response.data;
};

// ─── Cart APIs ────────────────────────────────────────────────────────────────

export const getCart = async () => {
    const response = await api.get('/cart');
    return response.data;
};

export const addToCart = async (productId, quantity = 1, replace = false) => {
    const response = await api.post('/cart/items', { productId, quantity, replace });
    return response.data;
};

export const updateCartItem = async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data;
};

export const removeFromCart = async (itemId) => {
    await api.delete(`/cart/items/${itemId}`);
};

export const clearCartApi = async () => {
    await api.delete('/cart');
};

// ─── Buy Now & Checkout APIs ──────────────────────────────────────────────────

export const buyNow = async (productId, quantity, deliveryAddress, paymentMethod, upiId) => {
    const response = await api.post('/cart/buynow', { productId, quantity, deliveryAddress, paymentMethod, upiId });
    return response.data;
};

export const checkoutCart = async (deliveryAddress, paymentMethod, upiId) => {
    const response = await api.post('/cart/checkout', { deliveryAddress, paymentMethod, upiId });
    return response.data;
};

// ─── UPI Payment Flow APIs ────────────────────────────────────────────────────

export const initiateUpiPayment = async ({ productId, quantity, deliveryAddress, upiId, cartCheckout }) => {
    const response = await api.post('/payments/upi/initiate', {
        productId, quantity, deliveryAddress, upiId, cartCheckout,
    });
    return response.data;
};

export const getPaymentStatus = async (paymentId) => {
    const response = await api.get(`/payments/${paymentId}/status`);
    return response.data;
};

// ─── Admin Analytics APIs ─────────────────────────────────────────────────────

export const fetchAnalyticsOverview = async () => {
    const response = await api.get('/admin/analytics/overview');
    return response.data;
};

export const fetchUserAnalytics = async (userId) => {
    const response = await api.get(`/admin/analytics/user/${userId}`);
    return response.data;
};

export const fetchTrends = async () => {
    const response = await api.get('/admin/analytics/trends');
    return response.data;
};

export const fetchRecommendationDebug = async (userId) => {
    const response = await api.get(`/admin/analytics/recommendations/debug/${userId}`);
    return response.data;
};

export default api;
