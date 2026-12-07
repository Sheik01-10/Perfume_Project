import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Edit3,
  Package,
  History,
  MapPin,
  Heart,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  Lock,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useShowToast } from '../context/ToastContext';
import { authApi, orderApi, userApi } from '../services/api';

const TABS = [
  { id: 'overview', label: 'View Profile', icon: User },
  { id: 'edit', label: 'Edit Profile', icon: Edit3 },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'history', label: 'Order History', icon: History },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
];

const EMPTY_ADDRESS = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export const Profile = () => {
  const { user, logout, updateUserState, refreshUser } = useAuth();
  const { wishlistItems, removeFromWishlist, moveToCart } = useWishlist();
  const showToast = useShowToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'overview';
  const activeTab = TABS.some((t) => t.id === initialTab) ? initialTab : 'overview';

  const setActiveTab = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Addresses state
  const [addresses, setAddresses] = useState(user?.savedAddresses || []);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
      });
      setAddresses(user.savedAddresses || []);
    }
  }, [user]);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      console.error('Failed to load orders:', err.message);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    fetchOrders();
  }, [refreshUser, fetchOrders]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const data = await userApi.updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
      });
      updateUserState(data.user);
      showToast('Profile updated in your account!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const data = await userApi.addAddress(addressForm);
      setAddresses(data.addresses || []);
      await refreshUser();
      setAddressForm(EMPTY_ADDRESS);
      setShowAddressForm(false);
      showToast('Delivery address saved!');
    } catch (err) {
      showToast(err.message || 'Failed to save address.', 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const data = await userApi.updateAddress(addressId, { isDefault: true });
      setAddresses(data.addresses || []);
      await refreshUser();
      showToast('Default delivery address updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update default address.', 'error');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const data = await userApi.deleteAddress(addressId);
      setAddresses(data.addresses || []);
      await refreshUser();
      showToast('Address removed.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete address.', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeOrders = orders.filter((o) =>
    ['Confirmed', 'Processing', 'Shipped'].includes(o.status)
  );

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Member';

  const renderOrderCard = (order) => (
    <div
      key={order._id || order.orderNumber}
      className="p-5 sm:p-6 bg-ivory rounded-2xl border border-luxury-border space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-luxury-border">
        <div>
          <span className="font-mono text-sm font-bold text-charcoal">
            {order.orderNumber}
          </span>
          <p className="text-[11px] text-charcoal/60 mt-0.5">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            {order.status}
          </span>
          <span className="font-serif text-base font-bold text-charcoal">
            ₹{Number(order.total || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {order.items?.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-11 h-14 object-cover rounded-lg bg-white border border-luxury-border flex-shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                  {item.brand}
                </span>
                <Link
                  to={`/product/${item.productId}`}
                  className="font-semibold text-charcoal hover:text-gold truncate block"
                >
                  {item.name}
                </Link>
                <span className="text-[11px] text-charcoal/60">
                  {item.size}ml × {item.quantity}
                </span>
              </div>
            </div>
            <span className="font-semibold text-charcoal flex-shrink-0">
              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
            </span>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-luxury-border flex flex-wrap justify-between gap-2 text-[11px] text-charcoal/65">
        <span>
          Deliver to: <strong className="text-charcoal">{order.shippingAddress?.fullName}</strong>,{' '}
          {order.shippingAddress?.street}, {order.shippingAddress?.city} -{' '}
          {order.shippingAddress?.pincode}
        </span>
        <span className="uppercase font-semibold text-charcoal">
          Payment: {order.paymentMethod?.toUpperCase()}
        </span>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 pb-24 space-y-8">
      {/* Top Profile Banner */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-charcoal text-ivory rounded-3xl p-6 sm:p-10 border border-gold/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center text-gold font-serif text-2xl sm:text-3xl font-bold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-gold font-bold mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Fragrance Hub Member</span>
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white capitalize">
              {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-ivory/75">{user?.email}</p>
            <p className="text-[11px] text-ivory/50 mt-1">Member since {memberSince}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-full bg-gold hover:bg-gold-light text-charcoal text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Scent Dashboard
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-full bg-charcoal-light hover:bg-rose-600/80 text-ivory text-xs font-semibold uppercase tracking-wider border border-ivory/15 transition-colors inline-flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-3xl p-4 border border-luxury-border shadow-sm space-y-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-charcoal text-ivory shadow-sm'
                    : 'text-charcoal/75 hover:bg-ivory hover:text-charcoal'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-gold' : 'text-gold-dark'}`} />
                  <span>{tab.label}</span>
                </span>
                {tab.id === 'orders' && activeOrders.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-gold text-charcoal font-bold">
                    {activeOrders.length}
                  </span>
                )}
                {tab.id === 'wishlist' && wishlistItems.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-gold text-charcoal font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 border-t border-luxury-border">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Tab Content */}
        <div className="lg:col-span-9 bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-sm">
          {/* 1. VIEW PROFILE */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-luxury-border">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal">
                    Account Overview
                  </h2>
                  <p className="text-xs text-charcoal/60 mt-0.5">
                    Your Fragrance Hub details synchronized with MongoDB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className="px-4 py-2 rounded-xl bg-ivory hover:bg-gold/15 border border-luxury-border text-xs font-semibold text-charcoal transition-colors"
                >
                  Edit Profile
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                    Total Orders
                  </span>
                  <span className="font-serif text-2xl font-bold text-charcoal mt-1 block">
                    {orders.length}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                    Saved Addresses
                  </span>
                  <span className="font-serif text-2xl font-bold text-charcoal mt-1 block">
                    {addresses.length}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                    Wishlist Scents
                  </span>
                  <span className="font-serif text-2xl font-bold text-charcoal mt-1 block">
                    {wishlistItems.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border space-y-1">
                  <span className="text-charcoal/50 uppercase font-bold text-[10px]">
                    Full Name
                  </span>
                  <p className="text-sm font-semibold text-charcoal capitalize">
                    {user?.name}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border space-y-1">
                  <span className="text-charcoal/50 uppercase font-bold text-[10px]">
                    Email Address
                  </span>
                  <p className="text-sm font-semibold text-charcoal">{user?.email}</p>
                </div>
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border space-y-1">
                  <span className="text-charcoal/50 uppercase font-bold text-[10px]">
                    Phone Number
                  </span>
                  <p className="text-sm font-semibold text-charcoal">
                    {user?.phone || 'Not added yet'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-ivory border border-luxury-border space-y-1">
                  <span className="text-charcoal/50 uppercase font-bold text-[10px]">
                    Member Since
                  </span>
                  <p className="text-sm font-semibold text-charcoal">{memberSince}</p>
                </div>
              </div>
            </div>
          )}

          {/* 2. EDIT PROFILE */}
          {activeTab === 'edit' && (
            <div className="space-y-8">
              <div className="pb-4 border-b border-luxury-border">
                <h2 className="font-serif text-2xl font-bold text-charcoal">
                  Edit Profile Details
                </h2>
                <p className="text-xs text-charcoal/60 mt-0.5">
                  Update your name, contact phone, or account password
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-charcoal mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-luxury-border text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-charcoal mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full px-4 py-2.5 rounded-xl bg-beige/40 border border-luxury-border text-sm text-charcoal/60 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-bold tracking-wider text-charcoal mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="e.g. 9876543210"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-luxury-border text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-3 rounded-full bg-charcoal hover:bg-gold text-ivory text-xs uppercase tracking-widest font-semibold transition-colors"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>

              <div className="pt-6 border-t border-luxury-border">
                <h3 className="font-serif text-lg font-bold text-charcoal mb-4 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-gold" />
                  <span>Change Password</span>
                </h3>
                <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-lg">
                  <input
                    type="password"
                    required
                    placeholder="Current Password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-luxury-border text-sm focus:outline-none focus:border-gold"
                  />
                  <input
                    type="password"
                    required
                    placeholder="New Password (min 6 characters)"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-luxury-border text-sm focus:outline-none focus:border-gold"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Confirm New Password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-luxury-border text-sm focus:outline-none focus:border-gold"
                  />
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-6 py-3 rounded-full bg-ivory hover:bg-charcoal text-charcoal hover:text-ivory border border-charcoal text-xs uppercase tracking-widest font-semibold transition-colors"
                  >
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 3. MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-luxury-border flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal">My Orders</h2>
                  <p className="text-xs text-charcoal/60 mt-0.5">
                    Your active &amp; recently confirmed luxury perfume orders
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="text-xs font-semibold text-gold-dark hover:underline"
                >
                  Shop More →
                </Link>
              </div>

              {ordersLoading ? (
                <p className="text-xs text-charcoal/60 py-8 text-center">Loading your orders...</p>
              ) : activeOrders.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-ivory rounded-2xl border border-luxury-border">
                  <Package className="w-10 h-10 text-gold mx-auto" />
                  <h3 className="font-serif text-lg font-semibold text-charcoal">
                    No Active Orders Yet
                  </h3>
                  <p className="text-xs text-charcoal/60">
                    Explore our collection and place your first luxury fragrance order.
                  </p>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 bg-charcoal text-ivory text-xs rounded-full hover:bg-gold transition-colors"
                  >
                    Browse Perfumes
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">{activeOrders.map(renderOrderCard)}</div>
              )}
            </div>
          )}

          {/* 4. ORDER HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-luxury-border">
                <h2 className="font-serif text-2xl font-bold text-charcoal">Order History</h2>
                <p className="text-xs text-charcoal/60 mt-0.5">
                  Complete archive of every order placed from your account
                </p>
              </div>

              {ordersLoading ? (
                <p className="text-xs text-charcoal/60 py-8 text-center">Loading order history...</p>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-ivory rounded-2xl border border-luxury-border">
                  <History className="w-10 h-10 text-gold mx-auto" />
                  <h3 className="font-serif text-lg font-semibold text-charcoal">
                    Your Order History is Empty
                  </h3>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 bg-charcoal text-ivory text-xs rounded-full hover:bg-gold transition-colors"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">{orders.map(renderOrderCard)}</div>
              )}
            </div>
          )}

          {/* 5. SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-luxury-border flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal">
                    Saved Addresses
                  </h2>
                  <p className="text-xs text-charcoal/60 mt-0.5">
                    Manage your shipping locations for faster express checkout
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((prev) => !prev)}
                  className="px-4 py-2.5 rounded-full bg-charcoal hover:bg-gold text-ivory text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddressForm ? 'Cancel' : 'Add Address'}</span>
                </button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="p-5 bg-ivory rounded-2xl border border-gold/40 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Label (Home, Office)"
                      value={addressForm.label}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, label: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={addressForm.fullName}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number *"
                      value={addressForm.phone}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Pincode *"
                      value={addressForm.pincode}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, pincode: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Street Address & Flat No. *"
                      value={addressForm.street}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, street: e.target.value }))
                      }
                      className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City *"
                      value={addressForm.city}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, city: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.state}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, state: e.target.value }))
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-luxury-border text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) =>
                        setAddressForm((prev) => ({ ...prev, isDefault: e.target.checked }))
                      }
                      className="accent-gold"
                    />
                    <span>Set as default shipping address</span>
                  </label>
                  <div>
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="px-6 py-2.5 rounded-full bg-charcoal hover:bg-gold text-ivory text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-ivory rounded-2xl border border-luxury-border">
                  <MapPin className="w-10 h-10 text-gold mx-auto" />
                  <h3 className="font-serif text-lg font-semibold text-charcoal">
                    No Saved Addresses
                  </h3>
                  <p className="text-xs text-charcoal/60">
                    Add a delivery address now or during checkout.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className={`p-5 rounded-2xl border space-y-2.5 ${
                        addr.isDefault
                          ? 'bg-gold/10 border-gold'
                          : 'bg-ivory border-luxury-border'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase font-bold tracking-wider text-gold-dark">
                          {addr.label || 'Address'}
                        </span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-charcoal">{addr.fullName}</p>
                      <p className="text-xs text-charcoal/75">
                        {addr.street}, {addr.city}
                        {addr.state ? `, ${addr.state}` : ''} - {addr.pincode}
                      </p>
                      <p className="text-xs text-charcoal/60">Phone: {addr.phone}</p>
                      <div className="pt-2 flex items-center gap-3">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr._id)}
                            className="text-xs font-semibold text-gold-dark hover:underline inline-flex items-center gap-1"
                          >
                            <Star className="w-3 h-3" />
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1 ml-auto"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-luxury-border flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal">
                    My Saved Wishlist ({wishlistItems.length})
                  </h2>
                  <p className="text-xs text-charcoal/60 mt-0.5">
                    Perfumes saved to your MongoDB account
                  </p>
                </div>
                <Link
                  to="/wishlist"
                  className="text-xs font-semibold text-gold-dark hover:underline"
                >
                  Open Full Wishlist Page →
                </Link>
              </div>

              {wishlistItems.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-ivory rounded-2xl border border-luxury-border">
                  <Heart className="w-10 h-10 text-rose-400 mx-auto" />
                  <h3 className="font-serif text-lg font-semibold text-charcoal">
                    Your Wishlist is Empty
                  </h3>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 bg-charcoal text-ivory text-xs rounded-full hover:bg-gold transition-colors"
                  >
                    Explore Fragrances
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistItems.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex gap-4 p-4 rounded-2xl bg-ivory border border-luxury-border items-center"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-16 h-20 object-cover rounded-xl bg-white flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">
                          {prod.brand}
                        </span>
                        <Link
                          to={`/product/${prod.id}`}
                          className="font-serif text-sm font-bold text-charcoal hover:text-gold truncate block"
                        >
                          {prod.name}
                        </Link>
                        <span className="text-xs font-semibold text-charcoal block mt-0.5">
                          ₹{prod.price?.toLocaleString('en-IN')}
                        </span>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => moveToCart(prod, prod.sizes?.[0] || 100)}
                            className="px-3 py-1.5 rounded-lg bg-charcoal hover:bg-gold text-ivory text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Move to Bag</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(prod.id)}
                            className="p-1.5 text-charcoal/50 hover:text-rose-600"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
