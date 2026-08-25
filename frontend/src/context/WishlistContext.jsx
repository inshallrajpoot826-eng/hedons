import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setProducts([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isWishlisted = (productId) => products.some((p) => p._id === productId);

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Please log in to use your wishlist.', 'error');
      return;
    }
    if (isWishlisted(productId)) {
      await api.delete(`/wishlist/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      showToast('Removed from wishlist.');
    } else {
      await api.post('/wishlist', { productId });
      showToast('Added to wishlist.');
      refreshWishlist();
    }
  };

  return (
    <WishlistContext.Provider value={{ products, isWishlisted, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
