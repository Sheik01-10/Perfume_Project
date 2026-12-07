import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useProducts } from './ProductContext';
import { useAuth } from './AuthContext';
import { useShowToast, useToast } from './ToastContext';
import { userApi } from '../services/api';

const CartContext = createContext();
const CartActionsContext = createContext();

const CART_STORAGE_KEY = 'fragrance_hub_cart';
const COUPON_STORAGE_KEY = 'fragrance_hub_coupon';

export const VALID_COUPONS = {
  FRAGRANCE20: { discountPercent: 20, description: '20% Off on entire luxury order' },
  WELCOME10: { discountPercent: 10, description: '10% Off Welcome Voucher' },
  SCENT500: { flatDiscount: 500, description: 'Flat ₹500 off on orders above ₹3,000' },
};

export const calculateSizePrice = (basePrice, size) => {
  if (size === 30) return Math.round(basePrice * 0.45);
  if (size === 50) return Math.round(basePrice * 0.65);
  if (size === 70 || size === 75 || size === 80) return Math.round(basePrice * 0.85);
  if (size === 100) return basePrice;
  if (size === 125 || size === 150) return Math.round(basePrice * 1.3);
  if (size === 200) return Math.round(basePrice * 1.6);
  return basePrice;
};

const serializeForApi = (items) =>
  items.map((item) => ({
    productId: item.productId || item.product?.id,
    size: item.size,
    quantity: item.quantity,
  }));

export const CartProvider = ({ children }) => {
  const { productMap } = useProducts();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const showToast = useShowToast();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartItemsRef = useRef(cartItems);
  cartItemsRef.current = cartItems;
  const appliedCouponRef = useRef(appliedCoupon);
  appliedCouponRef.current = appliedCoupon;
  const wasAuthenticatedRef = useRef(false);

  // Enrich cart items with latest MongoDB product details when catalog loads
  useEffect(() => {
    if (productMap.size === 0) return;
    setCartItems((prev) =>
      prev.map((item) => {
        const pid = item.productId || item.product?.id;
        const latest = productMap.get(pid);
        if (!latest) return item;
        return {
          ...item,
          productId: latest.id,
          product: latest,
          price: calculateSizePrice(latest.price, item.size),
          originalPrice: calculateSizePrice(latest.originalPrice, item.size),
        };
      })
    );
  }, [productMap]);

  // Persist guest cart to localStorage (only when unauthenticated)
  useEffect(() => {
    if (isAuthenticated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to persist cart', e);
    }
  }, [cartItems, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) return;
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to persist coupon', e);
    }
  }, [appliedCoupon, isAuthenticated]);

  // Sync cart with MongoDB upon authentication state changes
  useEffect(() => {
    if (authLoading) return;

    const syncCartOnLogin = async () => {
      try {
        const guestItems = cartItemsRef.current;
        const guestCoupon = appliedCouponRef.current;

        const data =
          guestItems.length > 0
            ? await userApi.mergeCart({
                items: serializeForApi(guestItems),
                appliedCouponCode: guestCoupon?.code || null,
              })
            : await userApi.getCart();

        setCartItems(Array.isArray(data.items) ? data.items : []);
        if (data.appliedCouponCode && VALID_COUPONS[data.appliedCouponCode]) {
          setAppliedCoupon({
            code: data.appliedCouponCode,
            ...VALID_COUPONS[data.appliedCouponCode],
          });
        } else {
          setAppliedCoupon(null);
        }

        localStorage.removeItem(CART_STORAGE_KEY);
        localStorage.removeItem(COUPON_STORAGE_KEY);
      } catch (err) {
        console.error('Failed to sync cart with server:', err.message);
      }
    };

    if (isAuthenticated && !wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = true;
      syncCartOnLogin();
    } else if (!isAuthenticated && wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false;
      setCartItems([]);
      setAppliedCoupon(null);
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [isAuthenticated, authLoading]);

  const persistRemoteCart = useCallback(
    async (nextItems, nextCouponCode) => {
      if (!isAuthenticated) return;
      try {
        await userApi.updateCart({
          items: serializeForApi(nextItems),
          appliedCouponCode: nextCouponCode ?? null,
        });
      } catch (err) {
        console.error('Failed to update remote cart:', err.message);
      }
    },
    [isAuthenticated]
  );

  const addToCart = useCallback(
    (product, selectedSize = 100, quantity = 1, openDrawer = true) => {
      const itemPrice = calculateSizePrice(product.price, selectedSize);
      const itemKey = `${product.id}-${selectedSize}`;

      const prev = cartItemsRef.current;
      const existingIndex = prev.findIndex((item) => item.itemKey === itemKey);
      let nextItems;
      if (existingIndex > -1) {
        nextItems = [...prev];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantity: nextItems[existingIndex].quantity + quantity,
        };
      } else {
        nextItems = [
          ...prev,
          {
            itemKey,
            productId: product.id,
            product,
            size: selectedSize,
            price: itemPrice,
            originalPrice: calculateSizePrice(product.originalPrice, selectedSize),
            quantity,
          },
        ];
      }

      setCartItems(nextItems);
      persistRemoteCart(nextItems, appliedCouponRef.current?.code || null);

      showToast(`Added ${product.name} (${selectedSize}ml) to cart`);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [persistRemoteCart, showToast]
  );

  const removeFromCart = useCallback(
    (itemKey) => {
      const nextItems = cartItemsRef.current.filter((item) => item.itemKey !== itemKey);
      setCartItems(nextItems);
      persistRemoteCart(nextItems, appliedCouponRef.current?.code || null);
      showToast('Item removed from cart', 'info');
    },
    [persistRemoteCart, showToast]
  );

  const updateQuantity = useCallback(
    (itemKey, newQuantity) => {
      if (newQuantity <= 0) {
        removeFromCart(itemKey);
        return;
      }
      const nextItems = cartItemsRef.current.map((item) =>
        item.itemKey === itemKey ? { ...item, quantity: newQuantity } : item
      );
      setCartItems(nextItems);
      persistRemoteCart(nextItems, appliedCouponRef.current?.code || null);
    },
    [persistRemoteCart, removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
    if (isAuthenticated) {
      userApi.clearCart().catch((err) => {
        console.error('Failed to clear remote cart:', err.message);
      });
    } else {
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [isAuthenticated]);

  const applyCoupon = useCallback(
    (code) => {
      const cleanCode = code.trim().toUpperCase();
      if (VALID_COUPONS[cleanCode]) {
        const nextCoupon = {
          code: cleanCode,
          ...VALID_COUPONS[cleanCode],
        };
        setAppliedCoupon(nextCoupon);
        persistRemoteCart(cartItemsRef.current, cleanCode);
        showToast(`Coupon '${cleanCode}' applied successfully!`);
        return { success: true, message: `Applied ${cleanCode}` };
      }
      showToast('Invalid coupon code. Try FRAGRANCE20 or WELCOME10', 'error');
      return { success: false, message: 'Invalid coupon code' };
    },
    [persistRemoteCart, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    persistRemoteCart(cartItemsRef.current, null);
    showToast('Coupon removed', 'info');
  }, [persistRemoteCart, showToast]);

  const { subtotal, couponDiscount, deliveryFee, total, totalItemCount } = useMemo(() => {
    const sub = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    let discount = 0;
    if (appliedCoupon && sub > 0) {
      if (appliedCoupon.discountPercent) {
        discount = Math.round((sub * appliedCoupon.discountPercent) / 100);
      } else if (appliedCoupon.flatDiscount && sub >= 3000) {
        discount = appliedCoupon.flatDiscount;
      }
    }

    const delivery = sub === 0 || sub >= 2500 ? 0 : 150;
    const grandTotal = Math.max(0, sub - discount + delivery);
    const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal: sub,
      couponDiscount: discount,
      deliveryFee: delivery,
      total: grandTotal,
      totalItemCount: count,
    };
  }, [cartItems, appliedCoupon]);

  const actionsValue = useMemo(
    () => ({
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      showToast,
      calculateSizePrice,
    }),
    [
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      showToast,
    ]
  );

  const cartValue = useMemo(
    () => ({
      cartItems,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      subtotal,
      couponDiscount,
      deliveryFee,
      total,
      totalItemCount,
      showToast,
      calculateSizePrice,
    }),
    [
      cartItems,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      subtotal,
      couponDiscount,
      deliveryFee,
      total,
      totalItemCount,
      showToast,
    ]
  );

  return (
    <CartActionsContext.Provider value={actionsValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </CartActionsContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const useCartActions = () => {
  const context = useContext(CartActionsContext);
  if (!context) {
    throw new Error('useCartActions must be used within a CartProvider');
  }
  return context;
};

export { useToast };
