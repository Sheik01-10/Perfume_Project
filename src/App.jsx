import React, { Suspense, lazy, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { ProductProvider } from './context/ProductContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { UserProfileProvider } from './context/UserProfileContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Toast } from './components/Toast';
import { ScrollToTop } from './components/ScrollToTop';
import { SplashScreen } from './components/SplashScreen';
import SmoothScroll from './components/SmoothScroll';

import { Home } from './pages/Home';

const Shop = lazy(() => import('./pages/Shop').then((m) => ({ default: m.Shop })));
const Brands = lazy(() => import('./pages/Brands').then((m) => ({ default: m.Brands })));
const BrandDetails = lazy(() => import('./pages/BrandDetails').then((m) => ({ default: m.BrandDetails })));
const ProductDetails = lazy(() => import('./pages/ProductDetails').then((m) => ({ default: m.ProductDetails })));
const MoodFinder = lazy(() => import('./pages/MoodFinder').then((m) => ({ default: m.MoodFinder })));
const FragranceQuiz = lazy(() => import('./pages/FragranceQuiz').then((m) => ({ default: m.FragranceQuiz })));
const AIStudio = lazy(() => import('./pages/AIStudio').then((m) => ({ default: m.AIStudio })));
const PersonalizedDashboard = lazy(() => import('./pages/PersonalizedDashboard').then((m) => ({ default: m.PersonalizedDashboard })));
const Wishlist = lazy(() => import('./pages/Wishlist').then((m) => ({ default: m.Wishlist })));
const Cart = lazy(() => import('./pages/Cart').then((m) => ({ default: m.Cart })));
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const SupportInfo = lazy(() => import('./pages/SupportInfo').then((m) => ({ default: m.SupportInfo })));

const ProtectedRoute = ({ children, message }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          message: message || 'Please sign in to access this page.',
        }}
      />
    );
  }

  return children;
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SmoothScroll>
          <ToastProvider>
            <ProductProvider>
              <AuthProvider>
                <CartProvider>
                  <WishlistProvider>
                    <UserProfileProvider>
                      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
                      <div
                        className={`min-h-screen flex flex-col bg-ivory text-charcoal font-sans antialiased ${
                          showSplash ? 'splash-home-stage' : ''
                        }`}
                      >
                        <ScrollToTop />
                        <Navbar />

                        <main className="flex-1">
                          <Suspense fallback={<div className="min-h-[75vh]" aria-hidden="true" />}>
                            <Routes>
                              <Route path="/" element={<Home />} />
                              <Route path="/shop" element={<Shop />} />
                              <Route path="/brands" element={<Brands />} />
                              <Route path="/brand/:brandId" element={<BrandDetails />} />
                              <Route path="/product/:productId" element={<ProductDetails />} />
                              <Route path="/mood-finder" element={<MoodFinder />} />
                              <Route path="/quiz" element={<FragranceQuiz />} />
                              <Route path="/ai-studio" element={<AIStudio />} />
                              <Route path="/dashboard" element={<PersonalizedDashboard />} />
                              <Route path="/wishlist" element={<Wishlist />} />
                              <Route path="/cart" element={<Cart />} />
                              <Route path="/login" element={<Login />} />
                              <Route
                                path="/checkout"
                                element={
                                  <ProtectedRoute message="Please sign in or create an account to complete your order.">
                                    <Checkout />
                                  </ProtectedRoute>
                                }
                              />
                              <Route
                                path="/profile"
                                element={
                                  <ProtectedRoute message="Please sign in to view your profile and orders.">
                                    <Profile />
                                  </ProtectedRoute>
                                }
                              />
                              <Route path="/about" element={<About />} />
                              <Route path="/about-us" element={<About />} />
                              <Route path="/contact" element={<Contact />} />
                              <Route path="/shipping" element={<SupportInfo section="shipping" />} />
                              <Route path="/returns" element={<SupportInfo section="returns" />} />
                              <Route path="/privacy-policy" element={<SupportInfo section="privacy" />} />
                              <Route path="/terms" element={<SupportInfo section="terms" />} />
                            </Routes>
                          </Suspense>
                        </main>

                        <Footer />
                        <CartDrawer />
                        <Toast />
                      </div>
                    </UserProfileProvider>
                  </WishlistProvider>
                </CartProvider>
              </AuthProvider>
            </ProductProvider>
          </ToastProvider>
        </SmoothScroll>
      </BrowserRouter>
    </MotionConfig>
  );
}
