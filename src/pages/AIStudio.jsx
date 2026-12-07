import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Droplets,
  GitCompare,
  MessageSquareText,
  TrendingUp,
  Bell,
  BellRing,
  Check,
  ArrowRight,
  SlidersHorizontal,
  Send,
  LayoutDashboard,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { moods } from '../data/moods';
import { ProductCard } from '../components/ProductCard';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { useUserProfile } from '../context/UserProfileContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import {
  getAIPersonalizedRecommendations,
  findSmartFragrances,
  getSkinChemistrySuggestions,
  findSimilarPerfumes,
  analyzeProductReviews,
  analyzeReviewText,
  predictPriceTrend,
} from '../utils/aiEngine';

const AI_TABS = [
  { id: 'recommend', label: 'AI Recommendations', icon: Sparkles },
  { id: 'finder', label: 'Smart Finder', icon: Compass },
  { id: 'skin', label: 'Skin Chemistry', icon: Droplets },
  { id: 'similar', label: 'Similar Scents', icon: GitCompare },
  { id: 'nlp', label: 'NLP Review AI', icon: MessageSquareText },
  { id: 'price', label: 'Price Predictor', icon: TrendingUp },
];

const FAMILIES = ['Fresh', 'Woody', 'Aromatic', 'Amber', 'Floral', 'Gourmand', 'Citrus'];
const POPULAR_NOTES = [
  'Bergamot', 'Oud', 'Vanilla', 'Rose', 'Sandalwood', 'Amber', 'Lavender', 'Musk', 'Jasmine', 'Cedar', 'Patchouli', 'Cardamom',
];
const OCCASIONS = [
  'All',
  'Office & Boardroom',
  'Date Night & Romantic',
  'Party & Clubbing',
  'Wedding & Festive',
  'Everyday Signature',
  'Summer & Outdoors',
];
const SEASONS = ['All', 'Spring', 'Summer', 'Autumn', 'Winter'];

export const AIStudio = () => {
  const { products, loading } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'recommend';
  const activeTab = AI_TABS.some((t) => t.id === initialTab) ? initialTab : 'recommend';

  const {
    profile,
    updatePreferences,
    updateSkinProfile,
    togglePriceAlert,
    addUserReview,
  } = useUserProfile();
  const { wishlistItems } = useWishlist();
  const { cartItems, showToast } = useCart();

  const setActiveTab = useCallback(
    (tabId) => {
      setSearchParams({ tab: tabId });
    },
    [setSearchParams]
  );

  // Smart Finder local state
  const [finderCriteria, setFinderCriteria] = useState({
    mood: 'All',
    occasion: 'Date Night & Romantic',
    maxBudget: 15000,
    gender: 'All',
    season: 'All',
  });

  // Similar Detector / NLP / Price selected product
  const [selectedProductId, setSelectedProductId] = useState(
    () => searchParams.get('product') || ''
  );
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0] || null,
    [products, selectedProductId]
  );

  // Live NLP sandbox state
  const [sandboxText, setSandboxText] = useState('');
  const liveNlpPreview = useMemo(() => {
    if (!sandboxText.trim()) return null;
    return analyzeReviewText(sandboxText);
  }, [sandboxText]);

  // 1. AI Personalized Recommendations
  const aiRecommendations = useMemo(
    () =>
      getAIPersonalizedRecommendations(
        products,
        profile,
        {
          wishlistItems,
          cartItems,
          recentlyViewedIds: profile.recentlyViewedIds,
        },
        8
      ),
    [products, profile, wishlistItems, cartItems]
  );

  // 2. Smart Fragrance Finder
  const smartMatches = useMemo(
    () => findSmartFragrances(products, finderCriteria).slice(0, 8),
    [products, finderCriteria]
  );

  // 3. Skin Chemistry Suggestions
  const skinMatches = useMemo(
    () => getSkinChemistrySuggestions(products, profile.skinProfile, 8),
    [products, profile.skinProfile]
  );

  // 4. Similar Perfume Detection
  const similarResults = useMemo(
    () => (selectedProduct ? findSimilarPerfumes(selectedProduct, products, 6) : []),
    [selectedProduct, products]
  );

  // 5. NLP Review Analysis
  const nlpAnalysis = useMemo(
    () =>
      selectedProduct
        ? analyzeProductReviews(
            selectedProduct,
            profile.userReviews?.[selectedProduct.id] || []
          )
        : null,
    [selectedProduct, profile.userReviews]
  );

  // 6. Price Prediction
  const selectedPriceForecast = useMemo(
    () => (selectedProduct ? predictPriceTrend(selectedProduct) : null),
    [selectedProduct]
  );

  const catalogBestDeals = useMemo(() => {
    return products
      .map((p) => ({ product: p, forecast: predictPriceTrend(p) }))
      .sort((a, b) => {
        const aScore = a.forecast.signal === 'BUY_NOW' ? 2 : a.forecast.signal === 'WAIT_FOR_DROP' ? 1 : 0;
        const bScore = b.forecast.signal === 'BUY_NOW' ? 2 : b.forecast.signal === 'WAIT_FOR_DROP' ? 1 : 0;
        return bScore - aScore || b.forecast.discountPct - a.forecast.discountPct;
      })
      .slice(0, 6);
  }, [products]);

  const toggleFamily = (fam) => {
    const exists = profile.preferredFamilies.includes(fam);
    updatePreferences({
      preferredFamilies: exists
        ? profile.preferredFamilies.filter((f) => f !== fam)
        : [...profile.preferredFamilies, fam],
    });
  };

  const toggleNote = (note) => {
    const exists = profile.preferredNotes.includes(note);
    updatePreferences({
      preferredNotes: exists
        ? profile.preferredNotes.filter((n) => n !== note)
        : [...profile.preferredNotes, note],
    });
  };

  const handlePublishReview = (e) => {
    e.preventDefault();
    if (!sandboxText.trim() || !selectedProduct) return;
    addUserReview(selectedProduct.id, {
      author: 'You (Fragrance Hub Member)',
      city: 'Live Review',
      rating: liveNlpPreview?.sentiment === 'Negative' ? 2 : liveNlpPreview?.sentiment === 'Mixed' ? 3 : 5,
      text: sandboxText.trim(),
    });
    setSandboxText('');
    showToast('Review analyzed by NLP & added to product insights!');
  };

  const isAlertActive = selectedProduct ? profile.priceAlerts.includes(selectedProduct.id) : false;

  if (loading && !selectedProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-3">
        <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-charcoal/60">Loading AI Scent Studio catalog...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 pb-24">
      {/* Studio Hero Header */}
      <header className="bg-charcoal text-ivory rounded-3xl p-6 sm:p-10 border border-gold/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 border border-gold/35 text-gold-light text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>Fragrance Hub AI Intelligence Suite</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Olfactory AI Concierge Studio
            </h1>
            <p className="text-xs sm:text-sm text-ivory/75 leading-relaxed">
              Explore ML-powered perfume recommendations, smart mood &amp; budget matching, skin chemistry modeling, NLP review sentiment analysis, olfactory twin detection, and price trend forecasting.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gold hover:bg-gold-light text-charcoal rounded-full text-xs uppercase tracking-widest font-bold transition-colors shrink-0 shadow-md"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Open My Dashboard</span>
          </Link>
        </div>
      </header>

      {/* Feature Tabs Bar */}
      <nav aria-label="AI Features" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {AI_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap border transition-colors duration-200 ${
                active
                  ? 'bg-charcoal text-ivory border-gold shadow-sm'
                  : 'bg-white text-charcoal/75 border-luxury-border hover:border-gold hover:text-charcoal'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-gold' : 'text-gold-dark'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ====================================================================
          TAB 1: AI PERFUME RECOMMENDATION
      ==================================================================== */}
      {activeTab === 'recommend' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-luxury-border">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                  Preference &amp; Behavioral ML Engine
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  AI Perfume Recommendation
                </h2>
              </div>
              <div className="text-xs text-charcoal/60 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-gold" />
                <span>
                  Signals: {profile.preferredFamilies.length} families • {profile.preferredNotes.length} notes • {wishlistItems.length} wishlisted • {profile.recentlyViewedIds.length} viewed
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Families */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                  Preferred Fragrance Families
                </label>
                <div className="flex flex-wrap gap-2">
                  {FAMILIES.map((fam) => {
                    const selected = profile.preferredFamilies.includes(fam);
                    return (
                      <button
                        key={fam}
                        type="button"
                        onClick={() => toggleFamily(fam)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          selected
                            ? 'bg-charcoal text-ivory border-charcoal'
                            : 'bg-ivory text-charcoal/80 border-luxury-border hover:border-gold'
                        }`}
                      >
                        {fam}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Favorite Notes */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                  Favorite Key Notes
                </label>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_NOTES.map((note) => {
                    const selected = profile.preferredNotes.includes(note);
                    return (
                      <button
                        key={note}
                        type="button"
                        onClick={() => toggleNote(note)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-gold text-charcoal border-gold font-semibold'
                            : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                        }`}
                      >
                        {note}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Gender, Intensity & Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-luxury-border/70">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Gender Profile
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updatePreferences({ genderPreference: g })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        profile.genderPreference === g
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Projection Intensity
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['Light', 'Balanced', 'Intense'].map((int) => (
                    <button
                      key={int}
                      type="button"
                      onClick={() => updatePreferences({ preferredIntensity: int })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        profile.preferredIntensity === int
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                      }`}
                    >
                      {int}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                  <span>Max Budget</span>
                  <span className="text-gold-dark">₹{profile.budgetMax.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={40000}
                  step={100}
                  value={profile.budgetMax}
                  onChange={(e) => updatePreferences({ budgetMax: Number(e.target.value) })}
                  className="w-full accent-[#C4A46A] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-charcoal/50 mt-1">
                  <span>₹300</span>
                  <span>₹40,000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold text-charcoal">
              Top AI-Curated Recommendations For You
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {aiRecommendations.map(({ product, matchScore, reasons }) => (
                <div key={product.id} className="flex flex-col gap-2">
                  <ProductCard product={product} aiBadge={`${matchScore}% AI Match`} />
                  <div className="bg-white rounded-xl p-3 border border-luxury-border text-[11px] text-charcoal/75 space-y-1">
                    {reasons.slice(0, 2).map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 2: SMART FRAGRANCE FINDER
      ==================================================================== */}
      {activeTab === 'finder' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-6">
            <div className="pb-4 border-b border-luxury-border">
              <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                Mood • Occasion • Budget Engine
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                Smart Fragrance Finder
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Desired Mood
                </label>
                <select
                  value={finderCriteria.mood}
                  onChange={(e) => setFinderCriteria((p) => ({ ...p, mood: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  <option value="All">Any Mood</option>
                  {moods.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Target Occasion
                </label>
                <select
                  value={finderCriteria.occasion}
                  onChange={(e) => setFinderCriteria((p) => ({ ...p, occasion: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>{occ}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Gender &amp; Season
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={finderCriteria.gender}
                    onChange={(e) => setFinderCriteria((p) => ({ ...p, gender: e.target.value }))}
                    className="px-3 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                  >
                    {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    value={finderCriteria.season}
                    onChange={(e) => setFinderCriteria((p) => ({ ...p, season: e.target.value }))}
                    className="px-3 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                  >
                    {SEASONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                  <span>Budget Limit</span>
                  <span className="text-gold-dark">₹{finderCriteria.maxBudget.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={40000}
                  step={100}
                  value={finderCriteria.maxBudget}
                  onChange={(e) => setFinderCriteria((p) => ({ ...p, maxBudget: Number(e.target.value) }))}
                  className="w-full accent-[#C4A46A] cursor-pointer mt-2"
                />
                <div className="flex justify-between text-[10px] text-charcoal/50 mt-1">
                  <span>₹300</span>
                  <span>₹40,000</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {smartMatches.map(({ product, score, breakdown, reasons }) => (
              <div key={product.id} className="flex flex-col gap-2">
                <ProductCard product={product} aiBadge={`${score}% Smart Fit`} />
                <div className="bg-white rounded-xl p-3 border border-luxury-border text-[11px] space-y-2">
                  <div className="grid grid-cols-3 gap-1 text-center">
                    <div className="bg-ivory rounded-lg py-1">
                      <span className="block text-[9px] text-charcoal/50 uppercase">Mood</span>
                      <span className="font-bold text-charcoal">{breakdown.moodFit}%</span>
                    </div>
                    <div className="bg-ivory rounded-lg py-1">
                      <span className="block text-[9px] text-charcoal/50 uppercase">Occasion</span>
                      <span className="font-bold text-charcoal">{breakdown.occasionFit}%</span>
                    </div>
                    <div className="bg-ivory rounded-lg py-1">
                      <span className="block text-[9px] text-charcoal/50 uppercase">Budget</span>
                      <span className="font-bold text-charcoal">{breakdown.budgetFit}%</span>
                    </div>
                  </div>
                  {reasons[0] && (
                    <p className="text-charcoal/70 text-[11px] line-clamp-1">{reasons[0]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 3: SKIN CHEMISTRY-BASED SUGGESTION
      ==================================================================== */}
      {activeTab === 'skin' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-6">
            <div className="pb-4 border-b border-luxury-border">
              <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                Molecular Skin &amp; Climate Modeling
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                Skin Chemistry-Based Suggestions
              </h2>
              <p className="text-xs sm:text-sm text-charcoal/65 mt-1">
                Skin lipid balance, body temperature, and pH dramatically alter fragrance longevity and drydown. Configure your skin profile below.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Skin Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'dry', label: 'Dry' },
                    { id: 'oily', label: 'Oily' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'sensitive', label: 'Sensitive' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSkinProfile({ skinType: opt.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                        profile.skinProfile.skinType === opt.id
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Body Heat / Climate
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cool', label: 'Cool / AC' },
                    { id: 'moderate', label: 'Moderate' },
                    { id: 'warm', label: 'Warm / Humid' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSkinProfile({ bodyHeat: opt.id })}
                      className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                        profile.skinProfile.bodyHeat === opt.id
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Skin pH Tendency
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'acidic', label: 'Acidic' },
                    { id: 'neutral', label: 'Neutral' },
                    { id: 'alkaline', label: 'Alkaline' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSkinProfile({ skinPh: opt.id })}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                        profile.skinProfile.skinPh === opt.id
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-ivory text-charcoal/75 border-luxury-border hover:border-gold'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal block mb-2">
                  Scent Preference
                </label>
                <select
                  value={profile.skinProfile.preferredFamily}
                  onChange={(e) => updateSkinProfile({ preferredFamily: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  <option value="Any">Any Scent Family</option>
                  {FAMILIES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {skinMatches.map((item) => (
              <div key={item.product.id} className="flex flex-col gap-2">
                <ProductCard
                  product={item.product}
                  aiBadge={`${item.compatibilityScore}% Skin Fit`}
                />
                <div className="bg-white rounded-xl p-3.5 border border-luxury-border text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between font-semibold text-charcoal">
                    <span>Est. Wear on Your Skin:</span>
                    <span className="text-gold-dark">~{item.predictedHours} hrs</span>
                  </div>
                  <p className="text-charcoal/70 leading-snug">{item.highlights[0] || item.drydownCharacter}</p>
                  <p className="text-[10px] text-charcoal/55 border-t border-luxury-border/60 pt-1.5">
                    Tip: {item.sprayRecommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 4: SIMILAR PERFUME DETECTION
      ==================================================================== */}
      {activeTab === 'similar' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                  Olfactory Cosine &amp; Note-Pyramid Similarity
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  Similar Perfume Detection
                </h2>
                <p className="text-xs sm:text-sm text-charcoal/65 mt-1">
                  Select any fragrance to detect its closest olfactory twins and value alternatives.
                </p>
              </div>

              <div className="w-full md:w-80">
                <label className="text-[11px] font-bold uppercase tracking-wider text-charcoal/60 block mb-1.5">
                  Reference Fragrance
                </label>
                <select
                  value={selectedProduct.id}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} — {p.name} (₹{p.price.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Reference Banner */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-ivory border border-luxury-border">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                width={96}
                height={112}
                className="w-20 h-24 object-cover rounded-xl bg-white shrink-0"
              />
              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <span className="text-[11px] uppercase tracking-widest font-bold text-gold">
                  {selectedProduct.brand} • {selectedProduct.fragranceFamily}
                </span>
                <h3 className="font-serif text-xl font-bold text-charcoal">
                  {selectedProduct.name}
                </h3>
                <p className="text-xs text-charcoal/70">
                  Key Notes: {[...selectedProduct.topNotes, ...selectedProduct.heartNotes.slice(0, 2), ...selectedProduct.baseNotes.slice(0, 2)].join(', ')}
                </p>
              </div>
              <div className="text-center sm:text-right shrink-0">
                <span className="font-serif text-xl font-bold text-charcoal block">
                  ₹{selectedProduct.price.toLocaleString('en-IN')}
                </span>
                <Link
                  to={`/product/${selectedProduct.id}`}
                  className="text-xs font-semibold text-gold-dark hover:underline inline-flex items-center gap-1 mt-1"
                >
                  <span>Inspect Bottle</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarResults.map(({ product, similarityScore, sharedNotes, matchingTraits, isValueAlternative, savingsAmount }) => (
              <div key={product.id} className="flex flex-col gap-2">
                <ProductCard product={product} aiBadge={`${similarityScore}% Similar`} />
                <div className="bg-white rounded-xl p-3.5 border border-luxury-border text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-charcoal">
                      {matchingTraits.join(' • ') || product.fragranceFamily}
                    </span>
                    {isValueAlternative && (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                        Save ₹{savingsAmount.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {sharedNotes.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {sharedNotes.map((n) => (
                        <span key={n} className="px-2 py-0.5 bg-ivory border border-luxury-border rounded-md text-[10px] text-charcoal/75">
                          {n}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 5: NLP REVIEW ANALYSIS
      ==================================================================== */}
      {activeTab === 'nlp' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-luxury-border">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                  Aspect-Based Sentiment Mining
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  NLP Customer Review Analysis
                </h2>
              </div>

              <div className="w-full md:w-80">
                <label className="text-[11px] font-bold uppercase tracking-wider text-charcoal/60 block mb-1.5">
                  Analyze Perfume Reviews
                </label>
                <select
                  value={selectedProduct.id}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sentiment Overview & Aspect Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 p-5 rounded-2xl bg-ivory border border-luxury-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Overall Polarity Split
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {nlpAnalysis.positivePercent}% Positive
                  </span>
                </div>

                {/* Stacked Sentiment Bar */}
                <div className="w-full h-3 rounded-full overflow-hidden flex bg-beige/40">
                  <div className="bg-emerald-600 h-full" style={{ width: `${nlpAnalysis.positivePercent}%` }} />
                  <div className="bg-amber-400 h-full" style={{ width: `${nlpAnalysis.neutralPercent}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${nlpAnalysis.negativePercent}%` }} />
                </div>

                <div className="flex justify-between text-[11px] text-charcoal/70">
                  <span>Positive: <strong>{nlpAnalysis.positivePercent}%</strong></span>
                  <span>Mixed: <strong>{nlpAnalysis.neutralPercent}%</strong></span>
                  <span>Negative: <strong>{nlpAnalysis.negativePercent}%</strong></span>
                </div>

                <p className="text-xs text-charcoal/80 leading-relaxed pt-2 border-t border-luxury-border">
                  {nlpAnalysis.aiSummary}
                </p>

                {/* Keywords */}
                <div className="space-y-2 pt-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Top Positive Signals
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {nlpAnalysis.topPositiveKeywords.map((k) => (
                      <span key={k.word} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[11px] font-medium">
                        +{k.word} ({k.count})
                      </span>
                    ))}
                  </div>
                  {nlpAnalysis.topNegativeKeywords.length > 0 && (
                    <>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block pt-1">
                        Constructive / Negative Signals
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {nlpAnalysis.topNegativeKeywords.map((k) => (
                          <span key={k.word} className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[11px] font-medium">
                            -{k.word} ({k.count})
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Aspect Scores + Live NLP Sandbox */}
              <div className="lg:col-span-7 space-y-5">
                <div className="p-5 rounded-2xl bg-white border border-luxury-border space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                    Aspect-Based Sentiment Scores
                  </span>
                  {nlpAnalysis.aspectBreakdown.map((item) => (
                    <div key={item.aspect} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-charcoal">{item.aspect}</span>
                        <span className="font-bold text-charcoal">{item.positiveScore}% positive</span>
                      </div>
                      <div className="w-full h-2 bg-ivory rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gold rounded-full"
                          style={{ width: `${item.positiveScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Interactive NLP Sandbox */}
                <form
                  onSubmit={handlePublishReview}
                  className="p-5 rounded-2xl bg-ivory border border-luxury-border space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Live NLP Sentiment Analyzer &amp; Review Input
                    </span>
                    {liveNlpPreview && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          liveNlpPreview.sentiment === 'Positive'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : liveNlpPreview.sentiment === 'Negative'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {liveNlpPreview.sentiment} ({liveNlpPreview.confidence}% conf.)
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={sandboxText}
                    onChange={(e) => setSandboxText(e.target.value)}
                    placeholder={`Type a review for ${selectedProduct.name} (e.g. "Amazing long-lasting vanilla drydown, though a bit pricey")...`}
                    className="w-full p-3 bg-white border border-luxury-border rounded-xl text-xs text-charcoal focus:outline-none focus:border-gold"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-charcoal/60">
                      {liveNlpPreview
                        ? `Detected aspects: ${Object.keys(liveNlpPreview.aspects).join(', ') || 'General impression'}`
                        : 'Detects negation, keywords & fragrance aspects in real time'}
                    </span>
                    <button
                      type="submit"
                      disabled={!sandboxText.trim()}
                      className="px-4 py-2 bg-charcoal hover:bg-gold disabled:opacity-40 text-ivory text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Analyze &amp; Save</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          TAB 6: AI PRICE PREDICTION
      ==================================================================== */}
      {activeTab === 'price' && (
        <section className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-card space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-luxury-border">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold block">
                  Seasonal &amp; Demand Time-Series Forecast
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  AI Product Price Prediction
                </h2>
              </div>

              <div className="w-full md:w-80">
                <label className="text-[11px] font-bold uppercase tracking-wider text-charcoal/60 block mb-1.5">
                  Select Fragrance to Forecast
                </label>
                <select
                  value={selectedProduct.id}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} — {p.name} (₹{p.price.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    width={72}
                    height={84}
                    className="w-16 h-20 object-cover rounded-xl bg-ivory border border-luxury-border"
                  />
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-gold">
                      {selectedProduct.brand}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-charcoal">
                      {selectedProduct.name}
                    </h3>
                    <span className="font-sans text-lg font-bold text-charcoal">
                      ₹{selectedPriceForecast.currentPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-2xl border ${
                    selectedPriceForecast.signal === 'BUY_NOW'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : selectedPriceForecast.signal === 'WAIT_FOR_DROP'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-ivory border-luxury-border text-charcoal'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider mb-1">
                    <span>{selectedPriceForecast.signalLabel}</span>
                    <span>{selectedPriceForecast.confidence}% Confidence</span>
                  </div>
                  <p className="text-xs opacity-85">{selectedPriceForecast.signalReason}</p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 bg-ivory rounded-xl border border-luxury-border">
                    <span className="text-[10px] text-charcoal/55 uppercase block">6M Avg</span>
                    <span className="text-xs font-bold text-charcoal">
                      ₹{selectedPriceForecast.historicalAvg.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="p-3 bg-ivory rounded-xl border border-luxury-border">
                    <span className="text-[10px] text-charcoal/55 uppercase block">3M Low</span>
                    <span className="text-xs font-bold text-emerald-700">
                      ₹{selectedPriceForecast.predicted3MonthLow.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="p-3 bg-ivory rounded-xl border border-luxury-border">
                    <span className="text-[10px] text-charcoal/55 uppercase block">Next Month</span>
                    <span className="text-xs font-bold text-charcoal">
                      ₹{selectedPriceForecast.predictedNextMonth.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    togglePriceAlert(selectedProduct.id);
                    showToast(
                      isAlertActive
                        ? `Removed price alert for ${selectedProduct.name}`
                        : `Price drop alert enabled for ${selectedProduct.name}`
                    );
                  }}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider border flex items-center justify-center gap-2 transition-colors ${
                    isAlertActive
                      ? 'bg-charcoal text-gold-light border-gold'
                      : 'bg-ivory hover:bg-charcoal hover:text-ivory text-charcoal border-luxury-border'
                  }`}
                >
                  {isAlertActive ? <BellRing className="w-4 h-4 text-gold" /> : <Bell className="w-4 h-4" />}
                  <span>{isAlertActive ? 'Price Alert Active (Saved in Dashboard)' : 'Track Price Drop Alert'}</span>
                </button>
              </div>

              <div className="lg:col-span-7 p-5 bg-ivory rounded-2xl border border-luxury-border">
                <PriceTrendChart series={selectedPriceForecast.series} />
              </div>
            </div>
          </div>

          {/* Top Forecasted Opportunities */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold text-charcoal">
              AI Price Signals Across Top Fragrances
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {catalogBestDeals.map(({ product, forecast }) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="bg-white rounded-2xl p-4 border border-luxury-border shadow-card hover:border-gold transition-colors flex items-center gap-4"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    width={64}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-20 object-cover rounded-xl bg-ivory shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold block">
                      {product.brand}
                    </span>
                    <h4 className="font-serif text-base font-bold text-charcoal truncate">
                      {product.name}
                    </h4>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-bold text-charcoal">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-charcoal/50">
                        Next M: ₹{forecast.predictedNextMonth.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        forecast.signal === 'BUY_NOW'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {forecast.signalLabel}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
