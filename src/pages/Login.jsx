import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Login = () => {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/profile';
  const redirectMessage = location.state?.message || '';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validate = () => {
    const next = {};
    if (mode === 'register' && name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
      } else {
        await login({
          email: email.trim(),
          password,
        });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-luxury-border shadow-luxury overflow-hidden"
      >
        {/* Left Luxury Editorial Panel */}
        <div className="lg:col-span-5 bg-charcoal text-ivory p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/35 text-gold-light text-[10px] font-bold uppercase tracking-[0.2em]">
              <Sparkles className="w-3 h-3 text-gold" />
              <span>Member Sanctuary</span>
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              {mode === 'login' ? 'Sign In to Fragrance Hub' : 'Join Fragrance Hub'}
            </h1>

            <p className="text-xs sm:text-sm text-ivory/75 leading-relaxed">
              Access your saved delivery addresses, track orders in real time, sync your private wishlist across devices, and complete secure luxury checkout.
            </p>
          </div>

          <div className="space-y-3 pt-8 border-t border-charcoal-light mt-8 relative z-10 text-xs text-ivory/80">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Encrypted JWT &amp; bcrypt member authentication</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Your shopping bag is preserved automatically</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 bg-[#FAF8F4]">
          {/* Mode Tabs */}
          <div className="flex gap-2 p-1 bg-white rounded-2xl border border-luxury-border mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrors({});
                setServerError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === 'login'
                  ? 'bg-charcoal text-ivory shadow-sm'
                  : 'text-charcoal/65 hover:text-charcoal'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrors({});
                setServerError('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === 'register'
                  ? 'bg-charcoal text-ivory shadow-sm'
                  : 'text-charcoal/65 hover:text-charcoal'
              }`}
            >
              Create Account
            </button>
          </div>

          {redirectMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-gold/15 border border-gold/40 text-xs text-charcoal font-medium">
              {redirectMessage}
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-sm text-charcoal border border-luxury-border focus:outline-none focus:border-gold"
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-rose-600 mt-1 font-medium">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-sm text-charcoal border border-luxury-border focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-sm text-charcoal border border-luxury-border focus:outline-none focus:border-gold"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-600 mt-1 font-medium">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gold-dark/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-white text-sm text-charcoal border border-luxury-border focus:outline-none focus:border-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-charcoal/50 hover:text-gold"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600 mt-1 font-medium">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-charcoal hover:bg-gold disabled:opacity-60 text-ivory text-xs uppercase tracking-widest font-semibold shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>
                {submitting
                  ? 'Authenticating...'
                  : mode === 'login'
                  ? 'Sign In & Continue'
                  : 'Create Account & Continue'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-luxury-border text-center">
            <Link
              to="/shop"
              className="text-xs text-charcoal/60 hover:text-gold transition-colors"
            >
              ← Continue browsing fragrances
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
