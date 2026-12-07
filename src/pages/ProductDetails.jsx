import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { useCartActions } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useLenis } from '../context/LenisContext';
import { ProductCard } from '../components/ProductCard';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { RevealSection } from '../components/Reveal';
import {
  predictPriceTrend,
  analyzeProductSkinCompatibility,
  analyzeProductReviews,
  analyzeReviewText,
  findSimilarPerfumes,
} from '../utils/aiEngine';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  Plus,
  Minus,
  Zap,
  TrendingUp,
  Bell,
  BellRing,
  Droplets,
  Sparkles,
  Send,
} from 'lucide-react';

export const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const lenisRef = useLenis();
  const { products, loading } = useProducts();
  const { isAuthenticated } = useAuth();
  const { addToCart, calculateSizePrice, showToast } = useCartActions();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const {
    profile,
    recordProductView,
    updateSkinProfile,
    togglePriceAlert,
    addUserReview,
  } = useUserProfile();

  const product = useMemo(
    () => products.find((p) => p.id === productId) || products[0] || null,
    [products, productId]
  );

  const [prevProductId, setPrevProductId] = useState(product?.id || '');
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 100);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product?.image || '');
  const [activeTab, setActiveTab] = useState('pyramid');
  const [showPriceChart, setShowPriceChart] = useState(false);
  const [reviewInput, setReviewInput] = useState('');

  if (product && prevProductId !== product.id) {
    setPrevProductId(product.id);
    setSelectedImage(product.image);
    setSelectedSize(product.sizes?.[0] || 100);
    setQuantity(1);
  }

  useEffect(() => {
    if (product?.id) {
      recordProductView(product.id);
    }
  }, [product?.id, recordProductView]);

  useEffect(() => {
    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [productId, lenisRef]);

  const currentPrice = product ? calculateSizePrice(product.price, selectedSize) : 0;
  const currentOriginalPrice = product ? calculateSizePrice(product.originalPrice, selectedSize) : 0;
  const discount =
    currentOriginalPrice > 0
      ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
      : 0;
  const isWishlisted = product ? isInWishlist(product.id) : false;
  const isPriceAlertActive = product ? profile.priceAlerts.includes(product.id) : false;

  // AI Engine Computations
  const priceForecast = useMemo(
    () => (product ? predictPriceTrend(product) : null),
    [product]
  );
  const skinCompatibility = useMemo(
    () => (product ? analyzeProductSkinCompatibility(product, profile.skinProfile) : null),
    [product, profile.skinProfile]
  );
  const nlpReviewReport = useMemo(
    () =>
      product
        ? analyzeProductReviews(product, profile.userReviews?.[product.id] || [])
        : null,
    [product, profile.userReviews]
  );
  const liveDraftSentiment = useMemo(() => {
    if (!reviewInput.trim()) return null;
    return analyzeReviewText(reviewInput);
  }, [reviewInput]);

  const brandProducts = useMemo(
    () =>
      product
        ? products.filter((p) => p.id !== product.id && p.brand === product.brand).slice(0, 4)
        : [],
    [products, product]
  );

  const aiSimilarProducts = useMemo(
    () => (product ? findSimilarPerfumes(product, products, 4) : []),
    [product, products]
  );

  if (loading && !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-3">
        <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-charcoal/60">Loading fragrance details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-charcoal">Perfume Not Found</h2>
        <Link
          to="/shop"
          className="inline-block px-6 py-2.5 bg-charcoal text-ivory text-xs rounded-full"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.inStock === false || product.stock === 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      showToast('This fragrance is currently out of stock.', 'error');
      return;
    }
    addToCart(product, selectedSize, quantity, true);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) {
      showToast('This fragrance is currently out of stock.', 'error');
      return;
    }
    addToCart(product, selectedSize, quantity, false);
    if (!isAuthenticated) {
      showToast('Please sign in to complete your order.', 'info');
      navigate('/login', {
        state: {
          from: '/checkout',
          message: 'Please sign in or create an account to proceed with checkout.',
        },
      });
      return;
    }
    navigate('/checkout');
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewInput.trim()) return;
    addUserReview(product.id, {
      author: 'Verified Connoisseur',
      city: 'Live Review',
      rating: liveDraftSentiment?.sentiment === 'Negative' ? 2 : liveDraftSentiment?.sentiment === 'Mixed' ? 3 : 5,
      text: reviewInput.trim(),
    });
    setReviewInput('');
    showToast('Review analyzed by NLP engine & added!');
  };

  return (
    <div className="space-y-16 pb-24 lg:pb-16 pt-4 sm:pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-charcoal/50 mb-8 overflow-x-auto whitespace-nowrap pb-1">
          <Link to="/" className="hover:text-gold transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-gold transition-colors">Shop</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/brand/${product.brandId}`} className="hover:text-gold transition-colors">{product.brand}</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-charcoal font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Product Master Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] sm:aspect-square rounded-3xl overflow-hidden bg-white border border-luxury-border shadow-md flex items-center justify-center p-4">
              <img
                key={selectedImage}
                src={selectedImage}
                alt={product.name}
                width={600}
                height={600}
                decoding="async"
                className="w-full h-full object-cover rounded-2xl transform-gpu hover:scale-105 transition-transform duration-500 ease-out"
              />
              {product.bestseller && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-charcoal text-ivory text-xs uppercase font-bold tracking-wider rounded-full shadow-md">
                  Bestseller
                </span>
              )}
              {product.newArrival && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-gold text-white text-xs uppercase font-bold tracking-wider rounded-full shadow-md">
                  New Arrival
                </span>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-24 rounded-xl overflow-hidden border-2 transition-[transform,opacity,border-color] duration-200 flex-shrink-0 bg-white transform-gpu ${
                      selectedImage === img
                        ? 'border-gold shadow-md scale-[1.03]'
                        : 'border-luxury-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" width={80} height={96} decoding="async" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust highlights */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-luxury-border text-center">
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <ShieldCheck className="w-5 h-5 text-gold mx-auto mb-1 stroke-[1.8]" />
                <span className="text-[11px] font-semibold text-charcoal block">100% Authentic</span>
                <span className="text-[10px] text-charcoal/50">Factory Sealed</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <Truck className="w-5 h-5 text-gold mx-auto mb-1 stroke-[1.8]" />
                <span className="text-[11px] font-semibold text-charcoal block">Luxury Shipping</span>
                <span className="text-[10px] text-charcoal/50">Insured Dispatch</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <RotateCcw className="w-5 h-5 text-gold mx-auto mb-1 stroke-[1.8]" />
                <span className="text-[11px] font-semibold text-charcoal block">7-Day Guarantee</span>
                <span className="text-[10px] text-charcoal/50">Easy Exchange</span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Purchase Options */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <Link
                  to={`/brand/${product.brandId}`}
                  className="text-xs font-bold uppercase tracking-widest text-gold hover:text-charcoal transition-colors"
                >
                  {product.brand}
                </Link>
                <span className="text-xs px-3 py-1 bg-beige/50 text-charcoal rounded-full font-medium">
                  {product.gender} • {product.category}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mt-2 leading-tight">
                {product.name}
              </h1>

              {/* Rating & NLP Quick Pill */}
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span className="text-xs font-bold text-charcoal">{product.rating}</span>
                </div>
                <span className="text-xs text-charcoal/60">
                  <strong>{product.reviews.toLocaleString()}</strong> reviews •{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="text-emerald-700 font-semibold hover:underline"
                  >
                    {nlpReviewReport.positivePercent}% NLP Positive
                  </button>
                </span>
              </div>
            </div>

            {/* Price Box + AI Price Prediction Insight */}
            <div className="p-5 bg-white rounded-2xl border border-luxury-border shadow-sm space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                  ₹{currentPrice.toLocaleString('en-IN')}
                </span>
                {currentOriginalPrice > currentPrice && (
                  <>
                    <span className="text-sm text-charcoal/40 line-through">
                      ₹{currentOriginalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="px-2 py-0.5 text-xs font-bold text-emerald-800 bg-emerald-50 rounded border border-emerald-200">
                      SAVE {discount}%
                    </span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-charcoal/50">
                  Inclusive of all taxes. Free express luxury delivery eligible on this item.
                </p>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    isOutOfStock
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : `In Stock${typeof product.stock === 'number' ? ` (${product.stock} available)` : ''}`}
                </span>
              </div>

              {/* AI Price Trend Bar */}
              <div className="pt-3 border-t border-luxury-border/70 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-gold" />
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        priceForecast.signal === 'BUY_NOW'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : priceForecast.signal === 'WAIT_FOR_DROP'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-ivory text-charcoal border-luxury-border'
                      }`}
                    >
                      AI Price Signal: {priceForecast.signalLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPriceChart((prev) => !prev)}
                      className="text-[11px] font-semibold text-gold-dark hover:underline"
                    >
                      {showPriceChart ? 'Hide Forecast' : 'View 3M Forecast'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        togglePriceAlert(product.id);
                        showToast(
                          isPriceAlertActive
                            ? 'Removed from dashboard price alerts'
                            : 'Price drop alert saved to your dashboard!'
                        );
                      }}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isPriceAlertActive
                          ? 'bg-charcoal text-gold border-gold'
                          : 'bg-ivory text-charcoal/60 border-luxury-border hover:border-gold'
                      }`}
                      title="Track price drop alert"
                    >
                      {isPriceAlertActive ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {showPriceChart && (
                  <div className="p-3 bg-ivory rounded-xl border border-luxury-border space-y-2">
                    <p className="text-[11px] text-charcoal/75">{priceForecast.signalReason}</p>
                    <PriceTrendChart series={priceForecast.series} compact />
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-charcoal/80 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Skin Chemistry Compatibility Quick Check */}
            <div className="p-4 bg-white rounded-2xl border border-luxury-border space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-gold" />
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Skin Chemistry Compatibility
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-charcoal text-gold-light text-xs font-bold">
                  {skinCompatibility.compatibilityScore}% Match • ~{skinCompatibility.predictedHours}h
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'dry', label: 'Dry' },
                  { id: 'oily', label: 'Oily' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'sensitive', label: 'Sensitive' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateSkinProfile({ skinType: s.id })}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                      profile.skinProfile.skinType === s.id
                        ? 'bg-gold text-charcoal border-gold'
                        : 'bg-ivory text-charcoal/70 border-luxury-border hover:border-gold'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-charcoal/70 leading-relaxed">
                {skinCompatibility.highlights[0] || skinCompatibility.drydownCharacter} •{' '}
                <span className="text-charcoal font-medium">{skinCompatibility.sprayRecommendation}</span>
              </p>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs uppercase font-bold tracking-wider text-charcoal">
                  Select Size (Volume)
                </label>
                <span className="text-xs text-charcoal/60 font-medium">
                  Currently selected: <strong>{selectedSize}ml</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.sizes?.map((size) => {
                  const sizePrice = calculateSizePrice(product.price, size);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2.5 rounded-xl border text-left transition-colors duration-200 ${
                        isSelected
                          ? 'bg-charcoal text-ivory border-charcoal shadow-sm'
                          : 'bg-white hover:bg-ivory border-luxury-border text-charcoal hover:border-gold'
                      }`}
                    >
                      <span className="font-semibold text-xs block">{size} ml</span>
                      <span className="text-[10px] opacity-70 block">
                        ₹{sizePrice.toLocaleString('en-IN')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 pt-2">
              <span className="text-xs uppercase font-bold tracking-wider text-charcoal">
                Quantity:
              </span>
              <div className="flex items-center border border-luxury-border rounded-xl bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 text-charcoal/70 hover:text-charcoal transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-xs font-bold text-charcoal">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-charcoal/70 hover:text-charcoal transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Purchase Buttons */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-4 bg-charcoal hover:bg-gold text-ivory text-xs uppercase tracking-widest font-semibold rounded-2xl shadow-lg transition-colors duration-200 flex items-center justify-center gap-2 group"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  className="w-full py-4 bg-gold hover:bg-gold-light text-charcoal text-xs uppercase tracking-widest font-semibold rounded-2xl shadow-md transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-charcoal" />
                  <span>Buy Now (Express)</span>
                </button>
              </div>

              <button
                onClick={() => toggleWishlist(product)}
                className={`w-full py-3 rounded-2xl border text-xs font-semibold uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 ${
                  isWishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-luxury-border bg-white text-charcoal hover:border-gold'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {/* Scent DNA Quick Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-luxury-border text-center">
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">Family</span>
                <span className="text-xs font-semibold text-charcoal mt-0.5 block">{product.fragranceFamily}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">Mood</span>
                <span className="text-xs font-semibold text-charcoal mt-0.5 block truncate">{product.mood}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">Longevity</span>
                <span className="text-xs font-semibold text-charcoal mt-0.5 block">{product.longevity}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-luxury-border">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gold block">Sillage</span>
                <span className="text-xs font-semibold text-charcoal mt-0.5 block">{product.sillage}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabbed Sections (with NLP Review Analysis) */}
        <RevealSection className="mt-16 sm:mt-24 bg-white rounded-3xl p-6 sm:p-10 border border-luxury-border shadow-sm">
          <div className="flex border-b border-luxury-border gap-6 sm:gap-8 mb-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('pyramid')}
              className={`pb-4 text-xs uppercase tracking-widest font-bold transition-colors whitespace-nowrap ${
                activeTab === 'pyramid'
                  ? 'text-gold border-b-2 border-gold'
                  : 'text-charcoal/60 hover:text-charcoal'
              }`}
            >
              Olfactory Pyramid &amp; Notes
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`pb-4 text-xs uppercase tracking-widest font-bold transition-colors whitespace-nowrap ${
                activeTab === 'details'
                  ? 'text-gold border-b-2 border-gold'
                  : 'text-charcoal/60 hover:text-charcoal'
              }`}
            >
              Occasions &amp; Specifications
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 text-xs uppercase tracking-widest font-bold transition-colors whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'text-gold border-b-2 border-gold'
                  : 'text-charcoal/60 hover:text-charcoal'
              }`}
            >
              NLP Review Analysis ({product.reviews})
            </button>
          </div>

          {activeTab === 'pyramid' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-ivory rounded-2xl border border-luxury-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    Top Notes
                  </span>
                  <span className="text-[10px] text-charcoal/50">0 - 30 Minutes</span>
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal">The First Impression</h4>
                <ul className="space-y-1.5 pt-1">
                  {product.topNotes?.map((note, idx) => (
                    <li key={idx} className="text-xs text-charcoal/80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-ivory rounded-2xl border border-luxury-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    Heart Notes
                  </span>
                  <span className="text-[10px] text-charcoal/50">1 - 4 Hours</span>
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal">The Central Character</h4>
                <ul className="space-y-1.5 pt-1">
                  {product.heartNotes?.map((note, idx) => (
                    <li key={idx} className="text-xs text-charcoal/80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-ivory rounded-2xl border border-luxury-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider rounded-md">
                    Base Notes
                  </span>
                  <span className="text-[10px] text-charcoal/50">4 - 24+ Hours</span>
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal">The Lasting Foundation</h4>
                <ul className="space-y-1.5 pt-1">
                  {product.baseNotes?.map((note, idx) => (
                    <li key={idx} className="text-xs text-charcoal/80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Brand House</span>
                  <span className="font-semibold text-charcoal">{product.brand}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Concentration</span>
                  <span className="font-semibold text-charcoal">Eau de Parfum (15-20% essence)</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Best Occasions</span>
                  <span className="font-semibold text-charcoal">{product.occasion}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Suitable Season</span>
                  <span className="font-semibold text-charcoal">{product.season || 'All Seasons'}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Longevity Rating</span>
                  <span className="font-semibold text-charcoal">{product.longevity}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Sillage Projection</span>
                  <span className="font-semibold text-charcoal">{product.sillage}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Available Sizes</span>
                  <span className="font-semibold text-charcoal">{product.sizes?.join('ml, ')}ml</span>
                </div>
                <div className="flex justify-between py-2 border-b border-luxury-border">
                  <span className="text-charcoal/60">Marketplace Verification</span>
                  <span className="font-semibold text-emerald-700">100% Quality Guaranteed</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* NLP Summary Header */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6 border-b border-luxury-border">
                <div className="lg:col-span-5 p-5 bg-ivory rounded-2xl border border-luxury-border space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-gold" />
                      <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                        NLP Sentiment Breakdown
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700">
                      {nlpReviewReport.positivePercent}% Positive
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-beige/40">
                    <div className="bg-emerald-600 h-full" style={{ width: `${nlpReviewReport.positivePercent}%` }} />
                    <div className="bg-amber-400 h-full" style={{ width: `${nlpReviewReport.neutralPercent}%` }} />
                    <div className="bg-rose-500 h-full" style={{ width: `${nlpReviewReport.negativePercent}%` }} />
                  </div>

                  <p className="text-xs text-charcoal/75 leading-relaxed">
                    {nlpReviewReport.aiSummary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {nlpReviewReport.topPositiveKeywords.slice(0, 4).map((k) => (
                      <span key={k.word} className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-semibold">
                        +{k.word}
                      </span>
                    ))}
                    {nlpReviewReport.topNegativeKeywords.slice(0, 2).map((k) => (
                      <span key={k.word} className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-semibold">
                        -{k.word}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                    Aspect-Based NLP Scores
                  </span>
                  {nlpReviewReport.aspectBreakdown.map((item) => (
                    <div key={item.aspect} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-charcoal/80 font-medium">{item.aspect}</span>
                        <span className="font-bold text-charcoal">{item.positiveScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-ivory rounded-full overflow-hidden">
                        <div className="h-full bg-gold rounded-full" style={{ width: `${item.positiveScore}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Write Live NLP-Analyzed Review */}
              <form onSubmit={handleSubmitReview} className="p-4 bg-ivory rounded-2xl border border-luxury-border space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Add Your Review (Instant NLP Classification)
                  </span>
                  {liveDraftSentiment && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-luxury-border">
                      Detected: {liveDraftSentiment.sentiment} ({liveDraftSentiment.confidence}%)
                    </span>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={reviewInput}
                    onChange={(e) => setReviewInput(e.target.value)}
                    placeholder={`Share your thoughts on ${product.name}...`}
                    className="flex-1 px-3.5 py-2 bg-white border border-luxury-border rounded-xl text-xs text-charcoal focus:outline-none focus:border-gold"
                  />
                  <button
                    type="submit"
                    disabled={!reviewInput.trim()}
                    className="px-4 py-2 bg-charcoal hover:bg-gold disabled:opacity-40 text-ivory text-xs font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit</span>
                  </button>
                </div>
              </form>

              {/* Analyzed Reviews List */}
              <div className="space-y-3">
                {nlpReviewReport.analyzedReviews.slice(0, 4).map((rev, idx) => (
                  <div key={idx} className="p-4 bg-ivory rounded-xl border border-luxury-border/60 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-serif font-bold text-sm text-charcoal">{rev.author}</span>
                        <span className="text-[10px] text-charcoal/45 ml-2">{rev.city}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          rev.nlp.sentiment === 'Positive'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : rev.nlp.sentiment === 'Negative'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        NLP: {rev.nlp.sentiment}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal/80 leading-relaxed">"{rev.text}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </RevealSection>

        {/* Related Perfumes from Same Brand */}
        {brandProducts.length > 0 && (
          <RevealSection className="mt-16 sm:mt-24 cv-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                  Brand Collection
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  More from {product.brand}
                </h3>
              </div>
              <Link
                to={`/brand/${product.brandId}`}
                className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold transition-colors"
              >
                View Brand Catalog →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {brandProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </RevealSection>
        )}

        {/* AI Similar Perfume Detection */}
        {aiSimilarProducts.length > 0 && (
          <RevealSection className="mt-16 sm:mt-24 cv-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
              <div>
                <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                  AI Similar Perfume Detection
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  Detected Olfactory Twins &amp; Alternatives
                </h3>
              </div>
              <Link
                to={`/ai-studio?tab=similar&product=${product.id}`}
                className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold transition-colors"
              >
                Compare All Similar Scents →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {aiSimilarProducts.map(({ product: simProd, similarityScore }) => (
                <ProductCard
                  key={simProd.id}
                  product={simProd}
                  aiBadge={`${similarityScore}% Similar`}
                />
              ))}
            </div>
          </RevealSection>
        )}
      </div>

      {/* Sticky Bottom Purchase Bar on Mobile */}
      <div className="lg:hidden fixed bottom-14 inset-x-0 z-30 bg-white/[0.98] border-t border-luxury-border p-3 shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-charcoal/50 block font-medium">Selected: {selectedSize}ml</span>
          <span className="font-serif text-lg font-bold text-charcoal">
            ₹{currentPrice.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddToCart}
            className="px-4 py-2.5 bg-charcoal text-ivory text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-gold transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            onClick={handleBuyNow}
            className="px-4 py-2.5 bg-gold text-charcoal text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-gold-light transition-colors"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};
