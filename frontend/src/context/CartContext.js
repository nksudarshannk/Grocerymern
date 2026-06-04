// src/context/CartContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../api/services';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart,    setCart]    = useState(null);
  const [loading, setLoading] = useState(false);

  // IMPORTANT: fetchCart defined BEFORE the useEffect that calls it
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await cartAPI.get();
      setCart(data.data.cart);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetch when auth state changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, fetchCart]);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      const { data } = await cartAPI.add(productId, quantity);
      setCart(data.data.cart);
      toast.success('Added to cart! 🛒');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart');
      return false;
    }
  }, []);

  const updateQuantity = useCallback(async (productId, quantity) => {
    try {
      const { data } = await cartAPI.update(productId, quantity);
      setCart(data.data.cart);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity');
    }
  }, []);

  const removeFromCart = useCallback(async (productId) => {
    try {
      const { data } = await cartAPI.remove(productId);
      setCart(data.data.cart);
      toast.info('Item removed from cart');
    } catch (err) {
      toast.error('Could not remove item');
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await cartAPI.clear();
      setCart(null);
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  }, []);

  const cartCount    = cart?.totalItems  || 0;
  const cartSubtotal = cart?.subtotal    || 0;
  const cartTotal    = cart?.total       || 0;
  const deliveryFee  = cart?.deliveryFee || 0;
  const cartItems    = cart?.items       || [];

  const isInCart = useCallback((productId) =>
    cartItems.some(item => {
      const id = item.product?._id || item.product;
      return id?.toString() === productId?.toString();
    }), [cartItems]);

  const getCartItemQty = useCallback((productId) => {
    const item = cartItems.find(item => {
      const id = item.product?._id || item.product;
      return id?.toString() === productId?.toString();
    });
    return item?.quantity || 0;
  }, [cartItems]);

  return (
    <CartContext.Provider value={{
      cart, cartItems, cartCount, cartSubtotal, cartTotal, deliveryFee, loading,
      fetchCart, addToCart, updateQuantity, removeFromCart, clearCart,
      isInCart, getCartItemQty,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
