import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart, addToCart as apiAddToCart, removeFromCart as apiRemoveFromCart, clearCartApi } from '../services/api';
import { getCurrentUser } from '../services/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cartCount, setCartCount] = useState(0);
    const [cartItems, setCartItems] = useState([]);
    const user = getCurrentUser();

    const refreshCart = useCallback(async () => {
        if (!getCurrentUser()) {
            setCartCount(0);
            setCartItems([]);
            return;
        }
        try {
            const data = await getCart();
            setCartCount(data.totalQuantity || 0);
            setCartItems(data.items || []);
        } catch {
            setCartCount(0);
        }
    }, []);

    useEffect(() => {
        refreshCart();
    }, [refreshCart, user?.email]);

    const addToCart = async (productId, quantity = 1) => {
        await apiAddToCart(productId, quantity);
        await refreshCart();
    };

    const removeFromCart = async (itemId) => {
        await apiRemoveFromCart(itemId);
        await refreshCart();
    };

    const clearCart = async () => {
        await clearCartApi();
        setCartCount(0);
        setCartItems([]);
    };

    return (
        <CartContext.Provider value={{ cartCount, cartItems, addToCart, removeFromCart, clearCart, refreshCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
};
