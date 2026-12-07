import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useCartActions } from './CartContext';
import { useProducts } from './ProductContext';
import { useAuth } from './AuthContext';
import { userApi } from '../services/api';

const WishlistContext = createContext();

const WISHLIST_STORAGE_KEY = 'fragrance_hub_wishlist';

export const WishlistProvider = ({ children }) => {
  const { productMap } = useProducts();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { addToCart, showToast } = useCartActions();

  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const wishlistItemsRef = useRef(wishlistItems);
  wishlistItemsRef.current = wishlistItems;
  const wasAuthenticatedRef = useRef(false);

  // Enrich cached wishlist items once MongoDB product catalog loads
  useEffect(() => {
    if (productMap.size === 0) return;
    setWishlistItems((prev) =>
      prev.map((item) => productMap.get(item.id) || item)
    );
  }, [productMap]);

  // Persist guest wishlist in localStorage
  useEffect(() => {
    if (isAuthenticated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    } catch (e) {
      console.error('Failed to persist wishlist', e);
    }
  }, [wishlistItems, isAuthenticated]);

  // Sync wishlist with MongoDB upon login / logout
  useEffect(() => {
    if (authLoading) return;

    const syncWishlistOnLogin = async () => {
      try {
        const guestIds = wishlistItemsRef.current.map((item) => item.id).filter(Boolean);
        const data =
          guestIds.length > 0
            ? await userApi.mergeWishlist(guestIds)
            : await userApi.getWishlist();

        setWishlistItems(Array.isArray(data.products) ? data.products : []);
        localStorage.removeItem(WISHLIST_STORAGE_KEY);
      } catch (err) {
        console.error('Failed to sync wishlist with server:', err.message);
      }
    };

    if (isAuthenticated && !wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = true;
      syncWishlistOnLogin();
    } else if (!isAuthenticated && wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false;
      setWishlistItems([]);
      localStorage.removeItem(WISHLIST_STORAGE_KEY);
    }
  }, [isAuthenticated, authLoading]);

  const wishlistIdSet = useMemo(
    () => new Set(wishlistItems.map((item) => item.id)),
    [wishlistItems]
  );

  const wishlistIdSetRef = useRef(wishlistIdSet);
  useEffect(() => {
    wishlistIdSetRef.current = wishlistIdSet;
  }, [wishlistIdSet]);

  const isInWishlist = useCallback(
    (productId) => wishlistIdSet.has(productId),
    [wishlistIdSet]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      const wasInWishlist = wishlistIdSetRef.current.has(product.id);
      setWishlistItems((prev) => {
        const exists = prev.some((item) => item.id === product.id);
        if (exists) {
          return prev.filter((item) => item.id !== product.id);
        }
        return [...prev, product];
      });

      if (wasInWishlist) {
        showToast(`Removed ${product.name} from wishlist`, 'info');
      } else {
        showToast(`Saved ${product.name} to wishlist`);
      }

      if (isAuthenticated) {
        try {
          const data = await userApi.toggleWishlist(product.id);
          if (Array.isArray(data.products)) {
            setWishlistItems(data.products);
          }
        } catch (err) {
          console.error('Failed to toggle wishlist in MongoDB:', err.message);
        }
      }
    },
    [isAuthenticated, showToast]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      setWishlistItems((prev) => prev.filter((item) => item.id !== productId));
      showToast('Removed from wishlist', 'info');

      if (isAuthenticated) {
        try {
          const data = await userApi.removeFromWishlist(productId);
          if (Array.isArray(data.products)) {
            setWishlistItems(data.products);
          }
        } catch (err) {
          console.error('Failed to remove wishlist item in MongoDB:', err.message);
        }
      }
    },
    [isAuthenticated, showToast]
  );

  const moveToCart = useCallback(
    (product, size = 100) => {
      addToCart(product, size, 1, true);
      removeFromWishlist(product.id);
    },
    [addToCart, removeFromWishlist]
  );

  const value = useMemo(
    () => ({
      wishlistItems,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
      moveToCart,
      wishlistCount: wishlistItems.length,
    }),
    [wishlistItems, isInWishlist, toggleWishlist, removeFromWishlist, moveToCart]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
