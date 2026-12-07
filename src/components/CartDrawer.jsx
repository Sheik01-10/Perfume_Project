import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Tag, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const CartDrawer = () => {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    couponDiscount,
    deliveryFee,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    showToast
  } = useCart();

  const { isAuthenticated } = useAuth();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    if (!isAuthenticated) {
      showToast('Please sign in to proceed with checkout.', 'info');
      navigate('/login', {
        state: {
          from: '/checkout',
          message: 'Please sign in or create an account to complete your order.',
        },
      });
      return;
    }
    navigate('/checkout');
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCoupon(couponInput);
      setCouponInput('');
    }
  };

  const freeDeliveryThreshold = 2500;
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const amountNeeded = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-charcoal/60"
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              data-lenis-prevent
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320, mass: 0.85 }}
              className="w-screen max-w-md bg-ivory flex flex-col shadow-2xl border-l border-luxury-border will-change-transform"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-luxury-border flex items-center justify-between bg-white">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-gold" />
                  <h2 className="font-serif text-xl font-semibold text-charcoal">
                    Your Shopping Bag ({cartItems.length})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-charcoal/60 hover:text-charcoal hover:bg-ivory rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free delivery tracker */}
              <div className="px-6 py-3 bg-beige/30 border-b border-luxury-border text-xs">
                {subtotal >= freeDeliveryThreshold ? (
                  <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Congratulations! You have unlocked <strong>FREE Luxury Delivery</strong>!</span>
                  </div>
                ) : (
                  <div>
                    <p className="text-charcoal/80 mb-1.5">
                      Add <strong>₹{amountNeeded.toLocaleString('en-IN')}</strong> more for <strong>FREE Delivery</strong>
                    </p>
                    <div className="w-full h-1.5 bg-beige rounded-full overflow-hidden">
                      <div
                        className="w-full h-full bg-gold origin-left transition-transform duration-300 ease-out transform-gpu rounded-full"
                        style={{ transform: `scaleX(${progressPercent / 100})` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cartItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                    <div className="w-20 h-20 rounded-full bg-beige/40 flex items-center justify-center text-gold">
                      <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-medium text-charcoal mb-1">Your bag is empty</h3>
                      <p className="text-sm text-charcoal/60 max-w-xs">
                        Explore our world-renowned multi-brand collection to discover your signature scent.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        navigate('/shop');
                      }}
                      className="px-6 py-2.5 bg-charcoal text-ivory text-sm font-medium rounded-full hover:bg-gold transition-colors"
                    >
                      Explore Fragrances
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div
                      key={item.itemKey}
                      className="flex gap-4 p-3.5 bg-white rounded-xl border border-luxury-border shadow-sm hover:border-gold/30 transition-colors duration-200"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        decoding="async"
                        className="w-20 h-24 object-cover rounded-lg bg-ivory flex-shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <span className="text-[11px] uppercase tracking-wider text-gold font-semibold">
                                {item.product.brand}
                              </span>
                              <h4 className="text-sm font-medium text-charcoal line-clamp-1">
                                {item.product.name}
                              </h4>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.itemKey)}
                              className="text-charcoal/40 hover:text-rose-500 p-1 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <span className="inline-block text-xs text-charcoal/60 mt-0.5">
                            Size: {item.size}ml
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-luxury-border rounded-lg bg-ivory">
                            <button
                              onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                              className="p-1.5 text-charcoal/70 hover:text-charcoal transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold text-charcoal">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                              className="p-1.5 text-charcoal/70 hover:text-charcoal transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-charcoal">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              {cartItems.length > 0 && (
                <div className="p-6 bg-white border-t border-luxury-border space-y-4">
                  {/* Coupon Form */}
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2.5 bg-gold/10 border border-gold/30 rounded-lg text-xs">
                      <div className="flex items-center gap-2 text-charcoal">
                        <Tag className="w-4 h-4 text-gold" />
                        <span>Code <strong>{appliedCoupon.code}</strong> applied ({appliedCoupon.description})</span>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-rose-600 hover:underline font-medium ml-2"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Coupon (e.g. FRAGRANCE20)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs border border-luxury-border rounded-lg focus:outline-none focus:border-gold uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-charcoal text-ivory text-xs font-medium rounded-lg hover:bg-gold transition-colors"
                      >
                        Apply
                      </button>
                    </form>
                  )}

                  {/* Summary Breakdown */}
                  <div className="space-y-1.5 text-xs text-charcoal/70 pt-1">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-medium text-charcoal">₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Discount</span>
                        <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span>
                        {deliveryFee === 0 ? (
                          <span className="text-emerald-700 font-medium">FREE</span>
                        ) : (
                          `₹${deliveryFee}`
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-serif font-bold text-charcoal pt-2 border-t border-luxury-border">
                      <span>Total</span>
                      <span className="text-charcoal font-sans font-bold">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        navigate('/cart');
                      }}
                      className="w-full py-3 px-4 border border-charcoal text-charcoal text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-charcoal hover:text-ivory transition-colors text-center"
                    >
                      View Cart
                    </button>
                    <button
                      onClick={handleCheckoutClick}
                      className="w-full py-3 px-4 bg-charcoal text-ivory text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-gold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
