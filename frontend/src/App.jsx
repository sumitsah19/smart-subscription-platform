import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import AdminDashboard from './components/AdminDashboard';
import AdminOrders from './components/AdminOrders';
import AdminOrderDetail from './components/AdminOrderDetail';
import AdminProducts from './components/AdminProducts';
import AdminAnalytics from './components/AdminAnalytics';
import CategoryPage from './components/CategoryPage';
import Recommendations from './components/Recommendations';
import Orders from './components/Orders';
import ProductList from './components/ProductList';
import SubscriptionList from './components/SubscriptionList';
import OrderHistory from './components/OrderHistory';
import OrderDetail from './components/OrderDetail';
import UserProfile from './components/UserProfile';
import Dashboard from './components/Dashboard';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import ProtectedRoute from './components/ProtectedRoute';
import { CartProvider } from './contexts/CartContext';

const App = () => {
    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <CartProvider>
            <div className="App">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/" element={<Home />} />
                    <Route 
                        path="/products" 
                        element={<ProductList />} 
                    />
                    <Route 
                        path="/subscriptions" 
                        element={
                            <ProtectedRoute>
                                <SubscriptionList />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/orders" 
                        element={
                            <ProtectedRoute>
                                <Orders />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/order-history" 
                        element={
                            <ProtectedRoute>
                                <OrderHistory />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/order-history/:orderId" 
                        element={
                            <ProtectedRoute>
                                <OrderDetail />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/recommendations" 
                        element={
                            <ProtectedRoute>
                                <Recommendations />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/profile" 
                        element={
                            <ProtectedRoute>
                                <UserProfile />
                            </ProtectedRoute>
                        } 
                    />
                    <Route path="/category/:slug" element={<CategoryPage />} />
                    <Route 
                        path="/dashboard" 
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        } 
                    />
                    {/* Admin Routes */}
                    <Route 
                        path="/admin" 
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/orders" 
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminOrders />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/orders/:orderId" 
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminOrderDetail />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/products" 
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminProducts />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/admin/analytics" 
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminAnalytics />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/cart" 
                        element={
                            <ProtectedRoute>
                                <Cart />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/checkout" 
                        element={
                            <ProtectedRoute>
                                <Checkout />
                            </ProtectedRoute>
                        } 
                    />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
            </CartProvider>
        </Router>
    );
};

export default App;