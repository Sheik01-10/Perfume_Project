import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  User,
  Check,
  ArrowRight,
  LogOut,
  Package,
  MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLenis } from '../context/LenisContext';
import { useAuth } from '../context/AuthContext';
import { useShowToast } from '../context/ToastContext';

const REMEMBER_EMAIL_KEY = 'fragrance_hub_remembered_email';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthModal = ({ isOpen, onClose }) => {
  const { user, login, register, logout } = useAuth();
  const showToast = useShowToast();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const shouldReduceMotion = useReducedMotion();
  const lenisRef = useLenis();
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const lenisInstance = lenisRef?.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenisInstance?.stop();

    const focusTimer = setTimeout(() => {
      firstInputRef.current?.focus();
    }, 120);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lenisInstance?.start();
    };
  }, [isOpen, lenisRef]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const switchMode = useCallback((nextMode) => {
    setMode(nextMode);
    setErrors({});
    setServerError('');
    setStatusMessage('');
    setPassword('');
    setShowPassword(false);
  }, []);

  const clearFieldError = (field) => {
    setServerError('');
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'register') {
      if (!fullName.trim()) {
        nextErrors.fullName = 'Please enter your full name.';
      } else if (fullName.trim().length < 2) {
        nextErrors.fullName = 'Name must be at least 2 characters.';
      }
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address (e.g. name@domain.com).';
    }

    if (mode !== 'forgot') {
      if (!password) {
        nextErrors.password = 'Please enter your password.';
      } else if (password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setServerError('');

    if (!validateForm()) return;

    const trimmedEmail = email.trim();

    if (mode === 'forgot') {
      setStatusMessage(
        `If an account exists for ${trimmedEmail}, password reset instructions have been noted. Please sign in or create a new account.`
      );
      showToast(`Password reset info noted for ${trimmedEmail}`);
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage failures
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          name: fullName.trim(),
          email: trimmedEmail,
          password,
        });
      } else {
        await login({
          email: trimmedEmail,
          password,
        });
      }

      setPassword('');
      setErrors({});
      setServerError('');
      onClose();
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOutClick = () => {
    logout();
    switchMode('login');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/60"
          />

          {/* Modal Card */}
          <motion.div
            data-lenis-prevent
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#FAF8F4] rounded-3xl shadow-2xl border border-gold/30 z-10 will-change-transform"
          >
            {/* Warm Cream Top Accent Header */}
            <div className="relative px-6 pt-7 pb-5 sm:px-8 sm:pt-8 bg-gradient-to-b from-[#F3EBDD]/85 via-[#FAF8F4] to-[#FAF8F4] border-b border-gold/20">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close login modal"
                className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-gold text-charcoal hover:text-ivory border border-gold/25 shadow-sm transition-colors duration-200"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/30 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark mb-3">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>Member Sanctuary</span>
              </div>

              {user ? (
                <>
                  <h2
                    id="auth-modal-title"
                    className="font-serif text-2xl sm:text-3xl font-bold text-charcoal tracking-tight"
                  >
                    Welcome, {user.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-charcoal/65 mt-1">
                    Signed in to your Fragrance Hub collection.
                  </p>
                </>
              ) : (
                <>
                  <h2
                    id="auth-modal-title"
                    className="font-serif text-2xl sm:text-3xl font-bold text-charcoal tracking-tight"
                  >
                    {mode === 'login' && 'Welcome to Fragrance Hub'}
                    {mode === 'register' && 'Create Your Account'}
                    {mode === 'forgot' && 'Reset Your Password'}
                  </h2>
                  <p className="text-xs sm:text-sm text-charcoal/65 mt-1">
                    {mode === 'login' &&
                      'Sign in to access your curated scents, wishlist, and checkout.'}
                    {mode === 'register' &&
                      'Join Fragrance Hub to curate your personal scent collection.'}
                    {mode === 'forgot' &&
                      'Enter your email address and we will help recover your account.'}
                  </p>
                </>
              )}
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8">
              {user ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white border border-luxury-border flex items-center gap-3.5 shadow-sm">
                    <div className="w-11 h-11 rounded-full bg-gold/15 border border-gold/35 flex items-center justify-center text-gold-dark flex-shrink-0 font-serif font-bold text-base">
                      {user.name?.charAt(0)?.toUpperCase() || <User className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-base font-semibold text-charcoal capitalize truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-charcoal/60 truncate">{user.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/profile"
                      onClick={onClose}
                      className="py-3 px-4 rounded-2xl bg-white hover:border-gold border border-luxury-border text-charcoal text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-gold-dark" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/profile?tab=orders"
                      onClick={onClose}
                      className="py-3 px-4 rounded-2xl bg-white hover:border-gold border border-luxury-border text-charcoal text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Package className="w-3.5 h-3.5 text-gold-dark" />
                      <span>My Orders</span>
                    </Link>
                  </div>

                  <Link
                    to="/profile?tab=addresses"
                    onClick={onClose}
                    className="w-full py-2.5 px-4 rounded-2xl bg-white hover:border-gold border border-luxury-border text-charcoal text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-gold-dark" />
                    <span>Saved Addresses</span>
                  </Link>

                  <Link
                    to="/dashboard"
                    onClick={onClose}
                    className="w-full py-3 px-6 rounded-full bg-gold hover:bg-gold-light text-charcoal text-xs uppercase tracking-widest font-bold transition-colors duration-200 flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Open My Personalized Dashboard</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleSignOutClick}
                    className="w-full py-3.5 px-6 rounded-full bg-charcoal hover:bg-gold text-ivory text-xs uppercase tracking-widest font-semibold transition-colors duration-300 flex items-center justify-center gap-2 shadow-md"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {serverError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
                    >
                      {serverError}
                    </div>
                  )}

                  {/* Full Name (Create Account only) */}
                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={firstInputRef}
                          id="auth-fullname"
                          type="text"
                          value={fullName}
                          autoComplete="name"
                          placeholder="Enter your full name"
                          aria-invalid={Boolean(errors.fullName)}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            clearFieldError('fullName');
                          }}
                          className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white text-sm text-charcoal placeholder:text-charcoal/40 border transition-colors focus:outline-none focus:ring-2 focus:ring-gold/25 ${
                            errors.fullName
                              ? 'border-rose-500 focus:border-rose-500'
                              : 'border-luxury-border focus:border-gold'
                          }`}
                        />
                      </div>
                      {errors.fullName && (
                        <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                          {errors.fullName}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={mode !== 'register' ? firstInputRef : undefined}
                        id="auth-email"
                        type="email"
                        value={email}
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError('email');
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white text-sm text-charcoal placeholder:text-charcoal/40 border transition-colors focus:outline-none focus:ring-2 focus:ring-gold/25 ${
                          errors.email
                            ? 'border-rose-500 focus:border-rose-500'
                            : 'border-luxury-border focus:border-gold'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password (Login & Create Account) */}
                  {mode !== 'forgot' && (
                    <div>
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          autoComplete={
                            mode === 'login' ? 'current-password' : 'new-password'
                          }
                          placeholder="Enter your password"
                          aria-invalid={Boolean(errors.password)}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            clearFieldError('password');
                          }}
                          className={`w-full pl-10 pr-11 py-3 rounded-xl bg-white text-sm text-charcoal placeholder:text-charcoal/40 border transition-colors focus:outline-none focus:ring-2 focus:ring-gold/25 ${
                            errors.password
                              ? 'border-rose-500 focus:border-rose-500'
                              : 'border-luxury-border focus:border-gold'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-charcoal/50 hover:text-gold transition-colors rounded-lg"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                          {errors.password}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Remember Me & Forgot Password (Login mode) */}
                  {mode === 'login' && (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
                        <span className="relative flex items-center justify-center w-4 h-4">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="peer sr-only"
                          />
                          <span className="w-4 h-4 rounded border border-gold/50 bg-white peer-checked:bg-gold peer-checked:border-gold peer-focus-visible:ring-2 peer-focus-visible:ring-gold/40 transition-colors flex items-center justify-center">
                            {rememberMe && <Check className="w-3 h-3 text-white stroke-[2.5]" />}
                          </span>
                        </span>
                        <span className="text-xs text-charcoal/75 group-hover:text-charcoal transition-colors">
                          Remember me
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-medium text-gold-dark hover:text-gold underline underline-offset-4 transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {/* Reset Password confirmation banner */}
                  {statusMessage && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-gold/15 border border-gold/35 text-xs text-charcoal leading-relaxed"
                    >
                      {statusMessage}
                    </div>
                  )}

                  {/* Primary Submit CTA */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3.5 px-6 rounded-full bg-charcoal hover:bg-gold disabled:opacity-60 text-ivory text-xs uppercase tracking-widest font-semibold shadow-lg transition-colors duration-200 flex items-center justify-center gap-2 group"
                  >
                    <span>
                      {submitting
                        ? 'Please wait...'
                        : mode === 'login'
                        ? 'Login'
                        : mode === 'register'
                        ? 'Create Account'
                        : 'Send Reset Link'}
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>

                  {/* Footer Mode Switcher */}
                  <div className="pt-4 border-t border-luxury-border/70 text-center text-xs text-charcoal/70 space-y-2">
                    <div>
                      {mode === 'login' ? (
                        <>
                          <span>New to Fragrance Hub? </span>
                          <button
                            type="button"
                            onClick={() => switchMode('register')}
                            className="font-semibold text-gold-dark hover:text-gold underline underline-offset-4 transition-colors"
                          >
                            Create Account
                          </button>
                        </>
                      ) : (
                        <>
                          <span>Already have an account? </span>
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="font-semibold text-gold-dark hover:text-gold underline underline-offset-4 transition-colors"
                          >
                            Back to Login
                          </button>
                        </>
                      )}
                    </div>
                    <div>
                      <Link
                        to="/login"
                        onClick={onClose}
                        className="text-[11px] text-charcoal/50 hover:text-gold transition-colors"
                      >
                        Open full sign-in page →
                      </Link>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
