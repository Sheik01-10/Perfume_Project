import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useLenis } from '../context/LenisContext';
import { orderApi } from '../services/api';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  Smartphone,
  Banknote,
  ArrowRight,
  ArrowLeft,
  MapPin,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
  }
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04 }
  }
};

const sectionAnimation = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.04 },
  transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
};

const MotionLink = motion.create ? motion.create(Link) : motion(Link);

export const Checkout = () => {
  const {
    cartItems,
    subtotal,
    couponDiscount,
    deliveryFee,
    total,
    clearCart,
    appliedCoupon,
    showToast,
  } = useCart();

  const { user, refreshUser } = useAuth();
  const { refreshProducts } = useProducts();
  const lenisRef = useLenis();

  const defaultAddress =
    user?.savedAddresses?.find((a) => a.isDefault) || user?.savedAddresses?.[0] || null;

  const [formData, setFormData] = useState({
    fullName: defaultAddress?.fullName || user?.name || '',
    email: user?.email || '',
    phone: defaultAddress?.phone || user?.phone || '',
    street: defaultAddress?.street || '',
    city: defaultAddress?.city || '',
    state: defaultAddress?.state || '',
    pincode: defaultAddress?.pincode || '',
    deliveryMethod: 'express',
    paymentMethod: 'upi',
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    notes: '',
  });

  const [saveAddress, setSaveAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user) return;
    const addr =
      user.savedAddresses?.find((a) => a.isDefault) || user.savedAddresses?.[0];
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || addr?.fullName || user.name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || addr?.phone || user.phone || '',
      street: prev.street || addr?.street || '',
      city: prev.city || addr?.city || '',
      state: prev.state || addr?.state || '',
      pincode: prev.pincode || addr?.pincode || '',
    }));
  }, [user]);

  const applySavedAddress = (addr) => {
    setFormData((prev) => ({
      ...prev,
      fullName: addr.fullName || prev.fullName,
      phone: addr.phone || prev.phone,
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
    }));
    setErrors({});
  };

  const scrollToPosition = (y) => {
    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(y);
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim())
      newErrors.fullName = 'Full name is required';

    if (!formData.email.trim() || !formData.email.includes('@'))
      newErrors.email = 'Valid email is required';

    if (!formData.phone.trim() || formData.phone.length < 10)
      newErrors.phone = 'Valid 10-digit phone number is required';

    if (!formData.street.trim())
      newErrors.street = 'Street address is required';

    if (!formData.city.trim())
      newErrors.city = 'City is required';

    if (!formData.pincode.trim() || formData.pincode.length < 6)
      newErrors.pincode = 'Valid 6-digit Pincode is required';

    return newErrors;
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setOrderError('');

    const formErrors = validateForm();

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      scrollToPosition(150);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cartItems.map((item) => ({
          productId: item.productId || item.product?.id,
          size: item.size,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          street: formData.street.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
        },
        deliveryMethod: formData.deliveryMethod,
        paymentMethod: formData.paymentMethod,
        paymentDetails: {
          upiId: formData.upiId,
          cardNumber: formData.cardNumber,
        },
        couponCode: appliedCoupon?.code || null,
        notes: formData.notes,
        saveAddress,
      };

      const data = await orderApi.create(payload);
      const created = data.order;

      const orderDetails = {
        orderNumber: created.orderNumber,
        date: new Date(created.createdAt || Date.now()).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        customer: {
          ...formData,
          ...created.shippingAddress,
          paymentMethod: created.paymentMethod,
        },
        items: created.items.map((item, idx) => ({
          itemKey: `${item.productId}-${item.size}-${idx}`,
          product: {
            name: item.name,
            brand: item.brand,
            image: item.image,
          },
          size: item.size,
          price: item.price,
          quantity: item.quantity,
        })),
        total: created.total,
        subtotal: created.subtotal,
        couponDiscount: created.couponDiscount,
        deliveryFee: created.deliveryFee,
      };

      setPlacedOrder(orderDetails);
      setOrderSuccess(true);
      clearCart();
      refreshProducts();
      refreshUser();
      showToast(`Order ${created.orderNumber} confirmed!`);

      try {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#C4A46A', '#171717', '#E8DDCB', '#FFD700'],
        });
      } catch {
        // Safe fallback
      }

      scrollToPosition(0);
    } catch (err) {
      setOrderError(err.message || 'Unable to place your order. Please try again.');
      showToast(err.message || 'Failed to place order', 'error');
      scrollToPosition(100);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 bg-ivory rounded-xl text-xs border ${
      errors[field] ? 'border-rose-500' : 'border-luxury-border'
    } focus:outline-none focus:border-gold transition-colors duration-200`;

  const labelClass =
    'text-xs uppercase font-bold tracking-wider text-charcoal block mb-1.5';

  const cardClass =
    'bg-white p-6 sm:p-8 rounded-3xl border border-luxury-border shadow-sm space-y-5';

  // ORDER SUCCESS SCREEN
  if (orderSuccess && placedOrder) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20"
      >
        <motion.div
          variants={fadeUp}
          className="bg-white rounded-3xl p-8 sm:p-12 border border-luxury-border shadow-luxury text-center space-y-6"
        >
          <motion.div
            initial={{ scale: 0, rotate: -35 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 14,
              delay: 0.15
            }}
            className="w-20 h-20 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm"
          >
            <CheckCircle2 className="w-10 h-10 stroke-[2]" />
          </motion.div>

          <motion.div variants={fadeUp}>
            <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
              Order Confirmed
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Thank You for Your Order!
            </h1>

            <p className="text-xs sm:text-sm text-charcoal/70 mt-2">
              Your demo luxury order{' '}
              <strong className="text-charcoal font-mono">
                {placedOrder.orderNumber}
              </strong>{' '}
              has been successfully registered.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="p-6 bg-ivory rounded-2xl border border-luxury-border text-left space-y-4"
          >
            <div className="flex justify-between items-center pb-3 border-b border-luxury-border text-xs">
              <span className="text-charcoal/60">
                Date: {placedOrder.date}
              </span>

              <span className="font-semibold text-charcoal">
                Payment Mode: {placedOrder.customer.paymentMethod.toUpperCase()}
              </span>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                Ordered Fragrances:
              </h4>

              {placedOrder.items.map((item, idx) => (
                <motion.div
                  key={item.itemKey || idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + idx * 0.05 }}
                  className="flex justify-between items-center text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold" />

                    <span className="font-medium text-charcoal">
                      {item.product.name} ({item.size}ml) × {item.quantity}
                    </span>
                  </div>

                  <span className="font-semibold text-charcoal">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="pt-3 border-t border-luxury-border space-y-1.5 text-xs text-charcoal/70">
              <div className="flex justify-between gap-4">
                <span>Shipping Address:</span>

                <span className="text-charcoal font-medium text-right max-w-xs">
                  {placedOrder.customer.fullName},{' '}
                  {placedOrder.customer.street},{' '}
                  {placedOrder.customer.city} -{' '}
                  {placedOrder.customer.pincode}
                </span>
              </div>

              <div className="flex justify-between text-base font-serif font-bold text-charcoal pt-2 border-t border-luxury-border/60">
                <span>Total Demo Amount:</span>

                <span className="font-sans font-bold">
                  ₹{placedOrder.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="pt-4 flex flex-col sm:flex-row justify-center gap-3"
          >
            <MotionLink
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18 }}
              to="/profile?tab=orders"
              className="px-8 py-3.5 bg-gold text-charcoal hover:bg-gold-light rounded-full text-xs uppercase tracking-widest font-bold transition-colors shadow-md transform-gpu"
            >
              View My Orders
            </MotionLink>

            <MotionLink
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18 }}
              to="/shop"
              className="px-8 py-3.5 bg-charcoal text-ivory hover:bg-gold rounded-full text-xs uppercase tracking-widest font-semibold transition-colors shadow-md transform-gpu"
            >
              Continue Exploring Fragrances
            </MotionLink>

            <MotionLink
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18 }}
              to="/"
              className="px-8 py-3.5 bg-ivory border border-luxury-border text-charcoal hover:border-gold rounded-full text-xs uppercase tracking-widest font-semibold transition-colors transform-gpu"
            >
              Back to Home
            </MotionLink>
          </motion.div>
        </motion.div>
      </motion.div>
    );
  }

  // EMPTY CART SCREEN
  if (cartItems.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-xl mx-auto px-4 py-20 text-center space-y-4"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16 }}
        >
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            No Items to Checkout
          </h2>
        </motion.div>

        <p className="text-xs text-charcoal/60">
          Please add perfumes to your shopping bag before proceeding to checkout.
        </p>

        <MotionLink
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.18 }}
          to="/shop"
          className="inline-block px-6 py-2.5 bg-charcoal text-ivory text-xs rounded-full transform-gpu"
        >
          Browse Shop
        </MotionLink>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16"
    >
      {/* PAGE HEADER */}
      <motion.div variants={fadeUp} className="mb-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase font-semibold text-charcoal hover:text-gold mb-3 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shopping Bag</span>
        </Link>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
          Express Luxury Checkout
        </h1>

        <p className="text-xs sm:text-sm text-charcoal/60 mt-1">
          Complete your delivery details below. Frontend demonstration mode — no actual payment transaction will be charged.
        </p>
      </motion.div>

      <form
        onSubmit={handleSubmitOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        {/* LEFT SIDE */}
        <div className="lg:col-span-8 space-y-8">
          {orderError && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
            >
              {orderError}
            </div>
          )}

          {/* CUSTOMER DETAILS */}
          <motion.section {...sectionAnimation} className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-luxury-border">
              <h3 className="font-serif text-xl font-bold text-charcoal">
                1. Customer & Delivery Address
              </h3>
              {user?.savedAddresses?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-charcoal/50 flex items-center gap-1 mr-1">
                    <MapPin className="w-3 h-3 text-gold" />
                    Saved:
                  </span>
                  {user.savedAddresses.map((addr) => (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="px-2.5 py-1 rounded-full bg-ivory hover:bg-gold/15 border border-luxury-border hover:border-gold text-[11px] font-semibold text-charcoal transition-colors"
                    >
                      {addr.label || addr.city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  name: 'fullName',
                  label: 'Full Name *',
                  type: 'text',
                  placeholder: 'e.g. Vikramaditya Rathore'
                },
                {
                  name: 'email',
                  label: 'Email Address *',
                  type: 'email',
                  placeholder: 'e.g. vikram@example.com'
                },
                {
                  name: 'phone',
                  label: 'Phone Number (For Delivery Updates) *',
                  type: 'tel',
                  placeholder: 'e.g. 9876543210',
                  wide: true
                },
                {
                  name: 'street',
                  label: 'Street Address & Flat / House No. *',
                  type: 'text',
                  placeholder: 'e.g. Penthouse 402, Royal Palms Avenue',
                  wide: true
                },
                {
                  name: 'city',
                  label: 'City *',
                  type: 'text',
                  placeholder: 'e.g. Mumbai'
                },
                {
                  name: 'pincode',
                  label: 'Pincode *',
                  type: 'text',
                  placeholder: 'e.g. 400001'
                }
              ].map((field) => (
                <div
                  key={field.name}
                  className={field.wide ? 'sm:col-span-2' : ''}
                >
                  <label className={labelClass}>
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    name={field.name}
                    required
                    placeholder={field.placeholder}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={inputClass(field.name)}
                  />

                  <AnimatePresence>
                    {errors[field.name] && (
                      <motion.span
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="text-[10px] text-rose-500 mt-1 block"
                      >
                        {errors[field.name]}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-charcoal/80 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="accent-gold"
              />
              <span>Save this delivery address to my Fragrance Hub profile</span>
            </label>
          </motion.section>

          {/* DELIVERY SELECTION */}
          <motion.section {...sectionAnimation} className={cardClass}>
            <h3 className="font-serif text-xl font-bold text-charcoal pb-3 border-b border-luxury-border">
              2. Delivery Selection
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  value: 'express',
                  title: 'Express Insured Courier (1-2 Days)',
                  description: 'Temperature-controlled luxury vehicle dispatch',
                  price: 'Free on orders above ₹2,500'
                },
                {
                  value: 'standard',
                  title: 'Standard Surface (3-5 Days)',
                  description: 'Eco-packaged secured parcel',
                  price: 'Free'
                }
              ].map(option => (
                <motion.label
                  key={option.value}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.18 }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 transform-gpu ${
                    formData.deliveryMethod === option.value
                      ? 'border-gold bg-gold/10'
                      : 'border-luxury-border bg-ivory hover:border-gold/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={option.value}
                    checked={formData.deliveryMethod === option.value}
                    onChange={handleChange}
                    className="mt-1 accent-gold"
                  />

                  <div>
                    <span className="font-semibold text-xs text-charcoal block">
                      {option.title}
                    </span>

                    <span className="text-[11px] text-charcoal/60 mt-0.5 block">
                      {option.description}
                    </span>

                    <span className="text-xs font-bold text-emerald-800 mt-1 block">
                      {option.price}
                    </span>
                  </div>
                </motion.label>
              ))}
            </div>
          </motion.section>

          {/* PAYMENT SELECTION */}
          <motion.section {...sectionAnimation} className={cardClass}>
            <div className="flex items-center justify-between pb-3 border-b border-luxury-border">
              <h3 className="font-serif text-xl font-bold text-charcoal">
                3. Payment Selection UI
              </h3>

              <span className="text-[11px] text-gold font-semibold uppercase tracking-wider">
                Demo Simulation
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  value: 'upi',
                  icon: Smartphone,
                  title: 'UPI / QR',
                  subtitle: 'GPay, PhonePe, Paytm'
                },
                {
                  value: 'card',
                  icon: CreditCard,
                  title: 'Credit / Debit Card',
                  subtitle: 'Visa, MC, Amex'
                },
                {
                  value: 'cod',
                  icon: Banknote,
                  title: 'Cash on Delivery',
                  subtitle: 'Pay on doorstep'
                }
              ].map(method => {
                const Icon = method.icon;
                const active = formData.paymentMethod === method.value;

                return (
                  <motion.button
                    key={method.value}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    onClick={() =>
                      setFormData(prev => ({
                        ...prev,
                        paymentMethod: method.value
                      }))
                    }
                    className={`p-4 rounded-2xl border text-center transition-colors flex flex-col items-center justify-center gap-2 transform-gpu ${
                      active
                        ? 'border-gold bg-charcoal text-ivory shadow-md'
                        : 'border-luxury-border bg-ivory hover:bg-beige/30 text-charcoal'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-gold" />

                    <span className="text-xs font-bold uppercase tracking-wider">
                      {method.title}
                    </span>

                    <span className="text-[10px] opacity-70">
                      {method.subtitle}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* PAYMENT INPUT ANIMATION */}
            <AnimatePresence mode="wait">
              {formData.paymentMethod === 'upi' && (
                <motion.div
                  key="upi"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 bg-ivory rounded-2xl border border-luxury-border space-y-2"
                >
                  <label className="text-xs font-bold text-charcoal block">
                    Enter Virtual Payment Address (UPI ID):
                  </label>

                  <input
                    type="text"
                    name="upiId"
                    placeholder="e.g. mobile@okaxis or user@upi"
                    value={formData.upiId}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-luxury-border focus:outline-none focus:border-gold"
                  />
                </motion.div>
              )}

              {formData.paymentMethod === 'card' && (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 bg-ivory rounded-2xl border border-luxury-border space-y-3"
                >
                  <div>
                    <label className="text-xs font-bold text-charcoal block mb-1">
                      Card Number (Demo):
                    </label>

                    <input
                      type="text"
                      name="cardNumber"
                      placeholder="4532 •••• •••• 8892"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-luxury-border focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-charcoal block mb-1">
                        Valid Thru:
                      </label>

                      <input
                        type="text"
                        name="cardExpiry"
                        placeholder="MM/YY"
                        value={formData.cardExpiry}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-luxury-border focus:outline-none focus:border-gold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-charcoal block mb-1">
                        CVV:
                      </label>

                      <input
                        type="password"
                        maxLength="4"
                        name="cardCvv"
                        placeholder="•••"
                        value={formData.cardCvv}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-luxury-border focus:outline-none focus:border-gold"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {formData.paymentMethod === 'cod' && (
                <motion.div
                  key="cod"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed"
                >
                  ✓ Cash on delivery selected. Please keep exact cash or UPI QR scan ready at the time of doorstep handoff.
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </div>

        {/* RIGHT SIDE - ORDER SUMMARY */}
        <motion.aside
          {...sectionAnimation}
          className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-luxury-border shadow-sm space-y-6 lg:sticky lg:top-28"
        >
          <h3 className="font-serif text-xl font-bold text-charcoal pb-3 border-b border-luxury-border">
            Order Review
          </h3>

          {/* PRODUCT PREVIEW */}
          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div
                key={item.itemKey}
                className="flex gap-3 items-center text-xs"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  decoding="async"
                  className="w-12 h-14 object-cover rounded-lg bg-ivory flex-shrink-0 transform-gpu hover:scale-105 transition-transform duration-200"
                />

                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                    {item.product.brand}
                  </span>

                  <h5 className="font-medium text-charcoal truncate">
                    {item.product.name}
                  </h5>

                  <span className="text-[11px] text-charcoal/50">
                    {item.size}ml × {item.quantity}
                  </span>
                </div>

                <span className="font-semibold text-charcoal">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          {/* PRICE DETAILS */}
          <div className="space-y-2 text-xs text-charcoal/70 pt-3 border-t border-luxury-border">
            <div className="flex justify-between">
              <span>Items Subtotal</span>

              <span className="font-semibold text-charcoal">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <AnimatePresence>
              {couponDiscount > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="flex justify-between text-emerald-700 font-semibold"
                >
                  <span>Voucher Savings ({appliedCoupon?.code})</span>

                  <span>
                    -₹{couponDiscount.toLocaleString('en-IN')}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between">
              <span>Delivery Cost</span>

              <span className="text-emerald-700 font-semibold uppercase">
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>

            <div className="flex justify-between text-base font-serif font-bold text-charcoal pt-3 border-t border-luxury-border">
              <span>Total Payable:</span>

              <motion.span
                key={total}
                initial={{ opacity: 0.5, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="font-sans font-bold"
              >
                ₹{total.toLocaleString('en-IN')}
              </motion.span>
            </div>
          </div>

          {/* PLACE ORDER */}
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="w-full py-4 bg-charcoal hover:bg-gold disabled:opacity-60 text-ivory text-xs uppercase tracking-widest font-semibold rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2 transform-gpu"
          >
            <span>{submitting ? 'Placing Your Order...' : 'Confirm & Place Demo Order'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>

          <p className="text-[11px] text-center text-charcoal/50 leading-relaxed">
            By placing this order you agree to our demo terms. No actual currency transaction occurs.
          </p>
        </motion.aside>
      </form>
    </motion.div>
  );
};
