import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout, getCurrentUser } from '../services/api';
import { useCart } from '../contexts/CartContext';

function Navbar() {
    const user = getCurrentUser();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const { cartCount } = useCart();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-3">
                <div className="flex justify-between items-center gap-6">
                    <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent whitespace-nowrap">
                        🛒 mahinatpurbazzar
                    </Link>
                    
                    {user && (
                        <form onSubmit={handleSearch} className="flex-1 max-w-md">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                />
                                <svg 
                                    className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </form>
                    )}
                    
                    {user && (
                        <div className="flex items-center gap-6">
                            
                            <Link to="/products" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">Products</Link>
                            <Link to="/subscriptions" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">My Subscriptions</Link>
                            <Link to="/order-history" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">Orders</Link>
                            <Link to="/recommendations" className="text-gray-700 hover:text-purple-600 font-medium transition-colors">Recommendations</Link>
                            {/* Cart Icon */}
                            <Link to="/cart" className="relative text-gray-700 hover:text-purple-600 transition-colors">
                                <span className="text-xl">🛒</span>
                                {cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                        {cartCount > 99 ? '99+' : cartCount}
                                    </span>
                                )}
                            </Link>
                            {user.role === 'ADMIN' && (
                                <Link to="/admin" className="text-orange-600 hover:text-orange-700 font-semibold transition-colors">Admin</Link>
                            )}
                            <div className="flex items-center gap-3 pl-6 border-l border-gray-300">
                                <Link to="/profile" className="text-sm text-gray-600 hover:text-purple-600 transition-colors">👤 {user.fullName}</Link>
                                <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium">
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
