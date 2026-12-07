import React, { useState, useEffect, useRef, memo } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  LayoutDashboard,
  Edit3,
  Package,
  History,
  MapPin,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { SearchBar } from './SearchBar';
import { AuthModal } from './AuthModal';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Shop All', path: '/shop' },
  { name: 'Men', path: '/shop?gender=Men', gender: 'Men' },
  { name: 'Women', path: '/shop?gender=Women', gender: 'Women' },
  { name: 'Unisex', path: '/shop?gender=Unisex', gender: 'Unisex' },
  { name: 'Brands', path: '/brands' },
  { name: 'Mood Finder', path: '/mood-finder' },
  { name: 'Quiz', path: '/quiz' },
  { name: 'AI Studio', path: '/ai-studio', isAI: true },
];

function isNavLinkActive(link, location) {
  const { pathname, search } = location;

  if (link.gender) {
    if (pathname !== '/shop') return false;
    const params = new URLSearchParams(search);
    return (params.get('gender') || '').toLowerCase() === link.gender.toLowerCase();
  }

  if (link.path === '/shop') {
    if (pathname !== '/shop') return false;
    const params = new URLSearchParams(search);
    const activeGender = (params.get('gender') || '').toLowerCase();
    return !['men', 'women', 'unisex'].includes(activeGender);
  }

  if (link.path === '/brands') {
    return pathname === '/brands' || pathname.startsWith('/brand/');
  }

  return pathname === link.path;
}

export const Navbar = memo(() => {
  const headerRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [prevRoute, setPrevRoute] = useState('');

  const { user: currentUser, isAuthenticated, logout } = useAuth();
  const { totalItemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();
  const currentRoute = `${location.pathname}${location.search}`;

  if (prevRoute !== currentRoute) {
    setPrevRoute(currentRoute);
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
    if (isProfileDropdownOpen) {
      setIsProfileDropdownOpen(false);
    }
  }

  useEffect(() => {
    if (!isProfileDropdownOpen) return undefined;

    const handleClickOutside = (e) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileDropdownOpen]);

  const handleLogoutClick = () => {
    setIsProfileDropdownOpen(false);
    logout();
    if (location.pathname === '/checkout' || location.pathname === '/profile') {
      navigate('/');
    }
  };

  // Zero-re-render scroll listener: updates data-scrolled directly on DOM via rAF
  useEffect(() => {
    let rafId = null;
    let lastScrolled = null;

    const updateScrollAttr = () => {
      rafId = null;
      const scrolled = window.scrollY > 30;
      if (scrolled !== lastScrolled && headerRef.current) {
        lastScrolled = scrolled;
        headerRef.current.dataset.scrolled = scrolled ? 'true' : 'false';
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScrollAttr);
      }
    };

    updateScrollAttr();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const handleOpenAccount = () => setIsAuthModalOpen(true);
    window.addEventListener('fragrance-hub:open-account', handleOpenAccount);
    return () => {
      window.removeEventListener('fragrance-hub:open-account', handleOpenAccount);
    };
  }, []);

  return (
    <>
      {/* Promotional Announcement Bar */}
      <div className="bg-charcoal text-ivory text-xs py-2 px-4 text-center font-medium tracking-wider flex items-center justify-center gap-2 relative z-40 border-b border-charcoal-light">
        <Sparkles className="w-3.5 h-3.5 text-gold inline" />
        <span>Discover your favorite fragrances | Free luxury delivery on orders above ₹2,500</span>
        <span className="hidden sm:inline font-mono text-gold-light ml-2 bg-charcoal-light px-2 py-0.5 rounded text-[10px]">
          CODE: FRAGRANCE20
        </span>
      </div>

      {/* Main Sticky Navbar (fixed layout height; GPU-only scroll transforms) */}
      <header
        ref={headerRef}
        data-scrolled="false"
        className="navbar-header sticky top-0 z-40 py-3 sm:py-3.5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Left Group: Mobile Hamburger + Brand Logo */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <div className="flex items-center lg:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-1.5 sm:p-2 text-charcoal hover:text-gold rounded-lg focus:outline-none transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>

              {/* Brand Logo */}
              <Link
                to="/"
                className="flex items-center gap-2 sm:gap-2.5 group shrink-0"
                aria-label="Fragrance Hub — Home"
              >
                <picture className="shrink-0">
                  <source srcSet="/images/logo.webp" type="image/webp" />
                  <img
                    src="/images/logo.png"
                    alt="Fragrance Hub monogram"
                    width={448}
                    height={512}
                    decoding="async"
                    className="navbar-logo-img h-10 sm:h-11 w-auto object-contain select-none"
                  />
                </picture>
                <div className="flex flex-col items-start">
                  <span className="font-serif text-lg sm:text-2xl lg:text-[21px] xl:text-[25px] font-bold tracking-tight text-charcoal group-hover:text-gold transition-colors leading-none whitespace-nowrap">
                    Fragrance Hub
                  </span>
                  <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold font-semibold mt-1 whitespace-nowrap">
                    Multi-Brand Marketplace
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-3 xl:gap-5">
              {navLinks.map((link) => {
                const active = isNavLinkActive(link, location);
                return (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    aria-current={active ? 'page' : undefined}
                    className={`group whitespace-nowrap text-[11px] uppercase tracking-wider transition-colors duration-200 hover:text-gold relative py-1.5 inline-flex items-center gap-1 ${
                      active
                        ? 'text-gold font-semibold'
                        : link.isAI
                        ? 'text-gold-dark font-semibold'
                        : 'text-charcoal/80 font-medium'
                    }`}
                  >
                    {link.isAI && <Sparkles className="w-3 h-3 text-gold" />}
                    <span>{link.name}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-gold origin-center transition-transform duration-200 ease-out ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </NavLink>
                );
              })}
            </nav>

            {/* Action Icons */}
            <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
              {/* Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-1.5 sm:p-2 text-charcoal hover:text-gold hover:bg-beige/30 rounded-full transition-colors flex items-center gap-1.5"
                title="Search fragrances"
                aria-label="Search"
              >
                <Search className="w-5 h-5 stroke-[1.8]" />
                <span className="hidden 2xl:inline text-xs font-medium text-charcoal/60">
                  Search...
                </span>
              </button>

              {/* Personalized AI Dashboard Link */}
              <Link
                to="/dashboard"
                className={`p-1.5 sm:p-2 rounded-full transition-colors relative ${
                  location.pathname === '/dashboard'
                    ? 'text-gold bg-beige/40'
                    : 'text-charcoal hover:text-gold hover:bg-beige/30'
                }`}
                title="My Personalized Scent Dashboard"
                aria-label="Personalized Dashboard"
              >
                <LayoutDashboard className="w-5 h-5 stroke-[1.8]" />
              </Link>

              {/* Wishlist Link */}
              <Link
                to="/wishlist"
                className="p-1.5 sm:p-2 text-charcoal hover:text-gold hover:bg-beige/30 rounded-full transition-colors relative"
                title="Wishlist"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5 stroke-[1.8]" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-4 h-4 bg-gold text-charcoal text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-1.5 sm:p-2 text-charcoal hover:text-gold hover:bg-beige/30 rounded-full transition-colors relative"
                title="Shopping Bag"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
                {totalItemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-4 h-4 bg-charcoal text-ivory text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {totalItemCount}
                  </span>
                )}
              </button>

              {/* Profile / Login Trigger */}
              <div className="relative" ref={profileDropdownRef}>
                {isAuthenticated && currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
                      aria-expanded={isProfileDropdownOpen}
                      aria-haspopup="menu"
                      title={`Signed in as ${currentUser.name}`}
                      aria-label="Open profile menu"
                      className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-gold/15 hover:bg-gold/25 border border-gold/40 text-charcoal transition-colors"
                    >
                      <span className="w-7 h-7 rounded-full bg-charcoal text-gold font-serif text-xs font-bold flex items-center justify-center">
                        {currentUser.name?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                      </span>
                      <span className="hidden xl:inline text-xs font-semibold max-w-[90px] truncate capitalize">
                        {currentUser.name?.split(' ')[0]}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-charcoal/70 transition-transform duration-200 ${
                          isProfileDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isProfileDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          role="menu"
                          className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl border border-gold/30 overflow-hidden z-50"
                        >
                          <div className="px-4 py-3.5 bg-[#FAF8F4] border-b border-luxury-border">
                            <p className="font-serif text-sm font-bold text-charcoal capitalize truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-[11px] text-charcoal/60 truncate">
                              {currentUser.email}
                            </p>
                          </div>

                          <div className="p-2 space-y-0.5 text-xs">
                            <Link
                              to="/profile?tab=overview"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <User className="w-4 h-4 text-gold-dark" />
                              <span>View Profile</span>
                            </Link>
                            <Link
                              to="/profile?tab=edit"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <Edit3 className="w-4 h-4 text-gold-dark" />
                              <span>Edit Profile</span>
                            </Link>
                            <Link
                              to="/profile?tab=orders"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <Package className="w-4 h-4 text-gold-dark" />
                              <span>My Orders</span>
                            </Link>
                            <Link
                              to="/profile?tab=history"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <History className="w-4 h-4 text-gold-dark" />
                              <span>Order History</span>
                            </Link>
                            <Link
                              to="/profile?tab=addresses"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <MapPin className="w-4 h-4 text-gold-dark" />
                              <span>Saved Addresses</span>
                            </Link>
                            <Link
                              to="/wishlist"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center justify-between px-3 py-2 rounded-xl text-charcoal hover:bg-ivory hover:text-gold-dark font-medium transition-colors"
                            >
                              <span className="flex items-center gap-2.5">
                                <Heart className="w-4 h-4 text-gold-dark" />
                                <span>Wishlist</span>
                              </span>
                              {wishlistCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-gold/20 text-charcoal text-[10px] font-bold">
                                  {wishlistCount}
                                </span>
                              )}
                            </Link>
                          </div>

                          <div className="p-2 border-t border-luxury-border bg-ivory/60">
                            <button
                              type="button"
                              onClick={handleLogoutClick}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Logout</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    className="p-1.5 sm:p-2 text-charcoal hover:text-gold hover:bg-beige/30 rounded-full transition-colors relative"
                    title="Account & Login"
                    aria-label="Sign in"
                  >
                    <User className="w-5 h-5 stroke-[1.8]" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 top-[102px] z-50 bg-charcoal/55"
            >
              <motion.div
                data-lenis-prevent
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="bg-ivory border-b border-luxury-border p-6 shadow-2xl max-h-[80vh] overflow-y-auto will-change-transform"
              >
                <nav className="flex flex-col space-y-3">
                  {navLinks.map((link) => {
                    const active = isNavLinkActive(link, location);
                    return (
                      <NavLink
                        key={link.name}
                        to={link.path}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between py-2.5 text-sm border-b border-luxury-border/40 transition-colors duration-200 ${
                          active
                            ? 'text-gold font-semibold'
                            : link.isAI
                            ? 'text-gold-dark font-semibold hover:text-gold'
                            : 'font-medium text-charcoal hover:text-gold'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          {link.isAI && <Sparkles className="w-4 h-4 text-gold" />}
                          <span>{link.name}</span>
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 transition-colors duration-200 ${
                            active ? 'text-gold' : 'text-charcoal/40'
                          }`}
                        />
                      </NavLink>
                    );
                  })}

                  <NavLink
                    to="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-semibold text-gold-dark hover:text-gold border-b border-luxury-border/40 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-gold" />
                      <span>My Scent Dashboard</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-charcoal/40" />
                  </NavLink>

                  <div className="pt-4 flex flex-col gap-2">
                    {isAuthenticated ? (
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="text-xs font-semibold text-gold-dark hover:text-gold py-1 transition-colors"
                        >
                          My Profile &amp; Orders
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            handleLogoutClick();
                          }}
                          className="text-left text-xs font-semibold text-rose-600 py-1 transition-colors"
                        >
                          Logout
                        </button>
                      </>
                    ) : (
                      <Link
                        to="/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-xs font-semibold text-gold-dark hover:text-gold py-1 transition-colors"
                      >
                        Sign In / Create Account
                      </Link>
                    )}
                    <Link
                      to="/about"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-xs text-charcoal/60 hover:text-charcoal py-1 transition-colors"
                    >
                      About Fragrance Hub
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-xs text-charcoal/60 hover:text-charcoal py-1 transition-colors"
                    >
                      Help & Contact Us
                    </Link>
                  </div>
                </nav>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Live Search Modal */}
      <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Login / Member Sanctuary Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/[0.98] border-t border-luxury-border py-2 px-3 flex items-center justify-around shadow-lg">
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium ${
            location.pathname === '/' ? 'text-gold font-semibold' : 'text-charcoal/60'
          }`}
        >
          <span className="text-base">🏛️</span>
          <span>Home</span>
        </Link>
        <Link
          to="/shop"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium ${
            location.pathname === '/shop' ? 'text-gold font-semibold' : 'text-charcoal/60'
          }`}
        >
          <span className="text-base">🛍️</span>
          <span>Shop</span>
        </Link>
        <Link
          to="/ai-studio"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium ${
            location.pathname === '/ai-studio' ? 'text-gold font-semibold' : 'text-charcoal/60'
          }`}
        >
          <Sparkles className="w-4 h-4 text-gold" />
          <span>AI Studio</span>
        </Link>
        <Link
          to="/wishlist"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium relative ${
            location.pathname === '/wishlist' ? 'text-gold font-semibold' : 'text-charcoal/60'
          }`}
        >
          <Heart className="w-4 h-4" />
          {wishlistCount > 0 && (
            <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-gold text-charcoal text-[9px] font-bold rounded-full flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
          <span>Wishlist</span>
        </Link>
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium text-charcoal/60 relative"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalItemCount > 0 && (
            <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-charcoal text-ivory text-[9px] font-bold rounded-full flex items-center justify-center">
              {totalItemCount}
            </span>
          )}
          <span>Bag</span>
        </button>
      </div>
    </>
  );
});

Navbar.displayName = 'Navbar';
