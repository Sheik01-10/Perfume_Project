import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Droplets,
  BellRing,
  Clock,
  Heart,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { products } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { useUserProfile } from '../context/UserProfileContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import {
  getAIPersonalizedRecommendations,
  getSkinChemistrySuggestions,
  predictPriceTrend,
} from '../utils/aiEngine';

const productMap = new Map(products.map((p) => [p.id, p]));

export const PersonalizedDashboard = () => {
  const { profile, togglePriceAlert, resetProfile } = useUserProfile();
  const { wishlistItems } = useWishlist();
  const { cartItems, showToast } = useCart();

  const currentUser = useMemo(() => {
    try {
      const raw = localStorage.getItem('fragrance_hub_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const recommendations = useMemo(
    () =>
      getAIPersonalizedRecommendations(
        products,
        profile,
        {
          wishlistItems,
          cartItems,
          recentlyViewedIds: profile.recentlyViewedIds,
        },
        4
      ),
    [profile, wishlistItems, cartItems]
  );

  const skinPicks = useMemo(
    () => getSkinChemistrySuggestions(products, profile.skinProfile, 4),
    [profile.skinProfile]
  );

  const recentlyViewedProducts = useMemo(
    () => profile.recentlyViewedIds.map((id) => productMap.get(id)).filter(Boolean).slice(0, 4),
    [profile.recentlyViewedIds]
  );

  const trackedAlerts = useMemo(() => {
    const ids = profile.priceAlerts.length > 0 ? profile.priceAlerts : ['dior-sauvage-edp', 'lattafa-khamrah'];
    return ids
      .map((id) => productMap.get(id))
      .filter(Boolean)
      .slice(0, 4)
      .map((product) => ({
        product,
        forecast: predictPriceTrend(product),
        isUserTracked: profile.priceAlerts.includes(product.id),
      }));
  }, [profile.priceAlerts]);

  const dominantFamily =
    profile.quizProfile?.dominantFamily ||
    profile.preferredFamilies[0] ||
    wishlistItems[0]?.fragranceFamily ||
    'Fresh & Woody';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 pb-24">
      {/* Personalized Greeting Header */}
      <header className="bg-charcoal text-ivory rounded-3xl p-6 sm:p-10 border border-gold/30 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/35 text-gold-light text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>Personalized AI Sanctuary</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              {currentUser ? `Welcome back, ${currentUser.name}` : 'Your Personal Scent Dashboard'}
            </h1>
            <p className="text-xs sm:text-sm text-ivory/75 max-w-2xl">
              Individual recommendations tailored from your olfactory quiz, skin chemistry, browsing history, wishlist, and tracked price forecasts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/ai-studio?tab=recommend"
              className="px-5 py-3 bg-gold hover:bg-gold-light text-charcoal text-xs font-bold uppercase tracking-wider rounded-full transition-colors inline-flex items-center gap-2"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Tune AI Preferences</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                resetProfile();
                showToast('AI Taste Profile reset to defaults.', 'info');
              }}
              className="px-4 py-3 bg-charcoal-light hover:bg-ivory/10 text-ivory/80 text-xs font-semibold rounded-full border border-ivory/15 transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Signals</span>
            </button>
          </div>
        </div>

        {/* Olfactory DNA Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-charcoal-light">
          <div className="p-4 rounded-2xl bg-charcoal-light/70 border border-ivory/10">
            <span className="text-[10px] uppercase tracking-wider text-gold font-bold block">
              Olfactory DNA
            </span>
            <span className="font-serif text-lg font-bold text-white mt-1 block">
              {profile.quizProfile?.profileName || `${dominantFamily} Profile`}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-charcoal-light/70 border border-ivory/10">
            <span className="text-[10px] uppercase tracking-wider text-gold font-bold block">
              Skin Chemistry
            </span>
            <span className="font-serif text-lg font-bold text-white mt-1 block capitalize">
              {profile.skinProfile.skinType} • {profile.skinProfile.bodyHeat} Heat
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-charcoal-light/70 border border-ivory/10">
            <span className="text-[10px] uppercase tracking-wider text-gold font-bold block">
              Saved &amp; Viewed
            </span>
            <span className="font-serif text-lg font-bold text-white mt-1 block">
              {wishlistItems.length} Wishlist • {recentlyViewedProducts.length} Viewed
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-charcoal-light/70 border border-ivory/10">
            <span className="text-[10px] uppercase tracking-wider text-gold font-bold block">
              Tracked Price Alerts
            </span>
            <span className="font-serif text-lg font-bold text-white mt-1 block">
              {profile.priceAlerts.length} Active Alerts
            </span>
          </div>
        </div>
      </header>

      {/* 1. Tailored AI Recommendations */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-1">
              Curated For You
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              Individual AI Perfume Recommendations
            </h2>
          </div>
          <Link
            to="/ai-studio?tab=recommend"
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold inline-flex items-center gap-1 transition-colors"
          >
            <span>Explore Full AI Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommendations.map(({ product, matchScore, reasons }) => (
            <div key={product.id} className="flex flex-col gap-2">
              <ProductCard product={product} aiBadge={`${matchScore}% For You`} />
              <div className="p-3 bg-white rounded-xl border border-luxury-border text-[11px] text-charcoal/75">
                {reasons[0]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Skin Chemistry Top Matches */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold inline-flex items-center gap-1.5 mb-1">
              <Droplets className="w-3.5 h-3.5" />
              <span>Skin Compatibility ({profile.skinProfile.skinType} / {profile.skinProfile.skinPh} pH)</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              Best Matches For Your Skin Chemistry
            </h2>
          </div>
          <Link
            to="/ai-studio?tab=skin"
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold inline-flex items-center gap-1 transition-colors"
          >
            <span>Update Skin Profile</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {skinPicks.map((item) => (
            <ProductCard
              key={item.product.id}
              product={item.product}
              aiBadge={`${item.compatibilityScore}% Skin Fit • ~${item.predictedHours}h`}
            />
          ))}
        </div>
      </section>

      {/* 3. Tracked Price Predictions */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold inline-flex items-center gap-1.5 mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{profile.priceAlerts.length > 0 ? 'Your Tracked Bottles' : 'Suggested Price Watches'}</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              Price Prediction &amp; Drop Watchlist
            </h2>
          </div>
          <Link
            to="/ai-studio?tab=price"
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold inline-flex items-center gap-1 transition-colors"
          >
            <span>Forecast Any Perfume</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trackedAlerts.map(({ product, forecast, isUserTracked }) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl p-5 border border-luxury-border shadow-card space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <Link to={`/product/${product.id}`} className="flex items-center gap-3.5 group">
                  <img
                    src={product.image}
                    alt={product.name}
                    width={56}
                    height={70}
                    loading="lazy"
                    decoding="async"
                    className="w-14 h-16 object-cover rounded-xl bg-ivory shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold block">
                      {product.brand}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-charcoal group-hover:text-gold transition-colors">
                      {product.name}
                    </h3>
                    <span className="text-sm font-bold text-charcoal">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => togglePriceAlert(product.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                    isUserTracked
                      ? 'bg-charcoal text-gold-light border-gold'
                      : 'bg-ivory text-charcoal/70 border-luxury-border hover:border-gold'
                  }`}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{isUserTracked ? 'Tracking' : 'Track'}</span>
                </button>
              </div>

              <PriceTrendChart series={forecast.series} compact />

              <div className="flex items-center justify-between text-xs pt-2 border-t border-luxury-border/60">
                <span className="font-semibold text-charcoal">{forecast.signalLabel}</span>
                <span className="text-charcoal/60">{forecast.confidence}% confidence</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Recently Viewed & Quick Actions */}
      {recentlyViewedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gold" />
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              Recently Viewed Scents
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Quick Quiz / Wishlist Callout */}
      {!profile.quizProfile && (
        <div className="bg-beige/35 rounded-3xl p-6 sm:p-8 border border-gold/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-charcoal text-gold flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-charcoal">
                Boost Recommendation Accuracy with the 2-Minute Scent Quiz
              </h3>
              <p className="text-xs text-charcoal/70 mt-0.5">
                Completing the diagnostic quiz locks in your baseline olfactory persona across your dashboard.
              </p>
            </div>
          </div>
          <Link
            to="/quiz"
            className="px-6 py-3 bg-charcoal hover:bg-gold text-ivory text-xs font-bold uppercase tracking-wider rounded-full transition-colors shrink-0"
          >
            Take Scent Quiz
          </Link>
        </div>
      )}
    </div>
  );
};
