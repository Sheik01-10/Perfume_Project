import React, { useState, useMemo, useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Star,
  Compass,
  Droplets,
  GitCompare,
  MessageSquareText,
  TrendingUp,
  LayoutDashboard,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { useProducts } from '../context/ProductContext';
import { brands } from '../data/brands';
import { categories } from '../data/categories';
import { moods } from '../data/moods';

import { ProductCard } from '../components/ProductCard';
import { CategoryCard } from '../components/CategoryCard';
import { MoodCard } from '../components/MoodCard';
import { NotesExplorer } from '../components/NotesExplorer';
import { HeroSlider } from '../components/HeroSlider';
import { RevealSection } from '../components/Reveal';
import {
  HomeEditorialBackground,
  HeroEditorialBackdrop,
} from '../components/HomeEditorialBackground';
import { useUserProfile } from '../context/UserProfileContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { getAIPersonalizedRecommendations } from '../utils/aiEngine';

const BUDGET_TIER_META = [
  {
    id: 'affordable',
    label: 'Affordable Everyday',
    range: '₹300 – ₹999',
    subtitle: 'Fogg, Denver, Wild Stone, Engage, Bella Vita & Beardo',
    filter: (p) => p.price >= 300 && p.price <= 999,
  },
  {
    id: 'mid-range',
    label: 'Mid-Range Signatures',
    range: '₹1,000 – ₹3,999',
    subtitle: 'Skinn by Titan, Forest Essentials, Lattafa & Rasasi',
    filter: (p) => p.price >= 1000 && p.price <= 3999,
  },
  {
    id: 'premium',
    label: 'Premium Designer & Niche',
    range: '₹4,000 – ₹12,000',
    subtitle: 'Bombay Perfumery, Forest Essentials, Versace, YSL & Armani',
    filter: (p) => p.price >= 4000 && p.price <= 12000,
  },
  {
    id: 'luxury',
    label: 'High-End Luxury',
    range: '₹12,001+',
    subtitle: 'Dior, Chanel, Tom Ford Private Blend & House of Creed',
    filter: (p) => p.price > 12000,
  },
];

const indianBrands = brands.filter((b) => b.origin.toLowerCase().includes('india'));
const globalBrands = brands.filter((b) => !b.origin.toLowerCase().includes('india'));

const AI_FEATURE_CARDS = [
  {
    title: 'AI Perfume Recommendation',
    desc: 'Customer preference & behavioral taste scoring.',
    to: '/ai-studio?tab=recommend',
    icon: Sparkles,
  },
  {
    title: 'Smart Fragrance Finder',
    desc: 'Mood, occasion & budget-based instant matching.',
    to: '/ai-studio?tab=finder',
    icon: Compass,
  },
  {
    title: 'Skin Chemistry Advisor',
    desc: 'Skin type, pH & climate longevity modeling.',
    to: '/ai-studio?tab=skin',
    icon: Droplets,
  },
  {
    title: 'NLP Review Analysis',
    desc: 'Positive/negative aspect sentiment mining.',
    to: '/ai-studio?tab=nlp',
    icon: MessageSquareText,
  },
  {
    title: 'Similar Perfume Detection',
    desc: 'Olfactory twins & smart value alternatives.',
    to: '/ai-studio?tab=similar',
    icon: GitCompare,
  },
  {
    title: 'Price Prediction',
    desc: '6-month history & 3-month price trend forecast.',
    to: '/ai-studio?tab=price',
    icon: TrendingUp,
  },
  {
    title: 'Personalized Dashboard',
    desc: 'Your Scent DNA, alerts & tailored picks.',
    to: '/dashboard',
    icon: LayoutDashboard,
  },
];

// Isolated Hero wrapper so slide transitions sync backdrop & slider without re-rendering Home
const HeroSection = memo(() => {
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  return (
    <section className="relative min-h-[85vh] lg:min-h-[90vh] flex items-center py-12 lg:py-20 overflow-hidden">
      <HeroEditorialBackdrop activeSlide={activeHeroSlide} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left z-10"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold/15 border border-gold/30 text-charcoal text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>The Premier AI-Powered Fragrance Sanctuary</span>
            </div>

            {/* Heading */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-charcoal tracking-tight leading-[1.12]">
              Discover Fragrances <br className="hidden sm:inline" />
              <span className="italic font-normal text-gold">
                That Define You.
              </span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-charcoal/70 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Explore iconic perfumes, timeless classics and new scents
              from the world's most loved fragrance houses—guided by AI
              recommendations, skin chemistry matching, and olfactory science.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link
                to="/shop"
                className="w-full sm:w-auto px-8 py-4 bg-charcoal text-ivory hover:bg-gold text-xs uppercase tracking-widest font-semibold rounded-full shadow-lg hover:shadow-luxury-hover transition-colors duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Shop All Perfumes</span>
                <ArrowRight className="w-4 h-4 transform-gpu group-hover:translate-x-1 transition-transform duration-200" />
              </Link>

              <Link
                to="/ai-studio"
                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-beige/40 text-charcoal border border-luxury-border text-xs uppercase tracking-widest font-semibold rounded-full shadow-sm hover:border-gold transition-colors duration-300 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Launch AI Scent Studio</span>
              </Link>
            </div>

            {/* Hero Stats */}
            <div className="pt-8 border-t border-luxury-border/60 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0 text-center lg:text-left">
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal block">
                  25+
                </span>
                <span className="text-[11px] uppercase tracking-wider text-charcoal/60">
                  Iconic Houses
                </span>
              </div>

              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal block">
                  7 AI
                </span>
                <span className="text-[11px] uppercase tracking-wider text-charcoal/60">
                  Smart Engines
                </span>
              </div>

              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal block">
                  4.9★
                </span>
                <span className="text-[11px] uppercase tracking-wider text-charcoal/60">
                  Curated Quality
                </span>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE - LUXURY SLIDING IMAGE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <HeroSlider onSlideChange={setActiveHeroSlide} />

              {/* FLOATING RATING CARD */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="absolute -bottom-6 -left-4 sm:-left-8 bg-white/95 p-4 rounded-2xl shadow-xl border border-luxury-border max-w-[210px] hidden sm:block z-30"
              >
                <div className="flex items-center gap-1.5 text-amber-500 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <h5 className="font-serif text-xs font-bold text-charcoal">
                  Curated Olfactory Art
                </h5>

                <p className="text-[10px] text-charcoal/60 mt-0.5">
                  Fogg, Skinn by Titan, Dior &amp; artisanal houses.
                </p>
              </motion.div>

              {/* FLOATING AI CARD */}
              <Link
                to="/ai-studio"
                className="absolute -top-4 -right-4 sm:-right-6 bg-charcoal text-ivory py-2.5 px-4 rounded-2xl shadow-xl border border-gold/40 flex items-center gap-2 z-30 hover:border-gold transition-colors"
              >
                <Sparkles className="w-4 h-4 text-gold" />

                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-gold block">
                    AI Match
                  </span>

                  <span className="text-xs font-medium text-white">
                    Find Your Scent
                  </span>
                </div>
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';

export const Home = () => {
  const { products } = useProducts();
  const [selectedHomeMood, setSelectedHomeMood] = useState(moods[1]);
  const [brandShowcaseFilter, setBrandShowcaseFilter] = useState('all');
  const [selectedBudgetTierId, setSelectedBudgetTierId] = useState('affordable');
  const { profile } = useUserProfile();
  const { wishlistItems } = useWishlist();
  const { cartItems } = useCart();

  const trendingProducts = useMemo(
    () => [
      ...products.filter((p) => p.price < 1000 && p.featured).slice(0, 3),
      ...products.filter((p) => p.price >= 1000 && p.price <= 6500 && p.featured).slice(0, 3),
      ...products.filter((p) => p.price > 6500 && (p.featured || p.bestseller)).slice(0, 2),
    ],
    [products]
  );

  const bestsellerProducts = useMemo(
    () => products.filter((p) => p.bestseller).slice(0, 4),
    [products]
  );

  const luxuryProducts = useMemo(
    () => products.filter((p) => p.category === 'Luxury Perfumes' || p.price > 15000).slice(0, 4),
    [products]
  );

  const arabicProducts = useMemo(
    () => products.filter((p) => p.category === 'Arabic Perfumes').slice(0, 4),
    [products]
  );

  const BUDGET_TIERS = useMemo(
    () =>
      BUDGET_TIER_META.map((tier) => ({
        ...tier,
        products: products.filter(tier.filter).slice(0, 4),
      })),
    [products]
  );

  const displayedBrands = useMemo(() => {
    if (brandShowcaseFilter === 'india') return indianBrands;
    if (brandShowcaseFilter === 'global') return globalBrands;
    return brands;
  }, [brandShowcaseFilter]);

  const activeBudgetTier = useMemo(
    () => BUDGET_TIERS.find((t) => t.id === selectedBudgetTierId) || BUDGET_TIERS[0],
    [BUDGET_TIERS, selectedBudgetTierId]
  );

  const handleSelectHomeMood = useCallback((m) => {
    setSelectedHomeMood(m);
  }, []);

  const aiRecommendedProducts = useMemo(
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
    [products, profile, wishlistItems, cartItems]
  );

  const moodMatchingProducts = useMemo(() => {
    return products.filter((p) => {
      return selectedHomeMood.scentFamilies.some(
        (f) =>
          p.fragranceFamily.toLowerCase().includes(f.toLowerCase()) ||
          p.mood.toLowerCase().includes(selectedHomeMood.name.toLowerCase())
      );
    }).slice(0, 4);
  }, [products, selectedHomeMood]);

  return (
    <div className="relative isolate home-editorial-canvas overflow-x-clip">
      <HomeEditorialBackground />

      <div className="relative z-10 space-y-16 sm:space-y-24">

      {/* 1. HERO SECTION */}
      <HeroSection />

      {/* 2. SHOP BY CATEGORY */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Curated Universes
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Shop by Category
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-charcoal/60 max-w-md mt-2 md:mt-0">
            From majestic oriental ouds to crisp Mediterranean waters,
            explore bespoke collections structured for every personality.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
            />
          ))}
        </div>
      </RevealSection>

      {/* 3. POPULAR PERFUME BRANDS */}
      <RevealSection className="bg-charcoal text-ivory py-16 sm:py-24 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Indian Icons &amp; World-Renowned Houses
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ivory">
              Shop Iconic Brands
            </h2>

            <p className="text-sm text-ivory/70 mt-3">
              From beloved Indian everyday &amp; artisanal houses like Fogg, Skinn by Titan, and Bombay Perfumery to French couture and royal Middle Eastern masters.
            </p>

            {/* Origin Quick Filter Tabs */}
            <div className="inline-flex flex-wrap justify-center gap-2 mt-6 bg-charcoal-light/80 p-1.5 rounded-full border border-ivory/10">
              {[
                { id: 'all', label: `All Houses (${brands.length})` },
                { id: 'india', label: `Indian Brands (${indianBrands.length})` },
                { id: 'global', label: `Global & Arabic (${globalBrands.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBrandShowcaseFilter(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors duration-200 ${
                    brandShowcaseFilter === tab.id
                      ? 'bg-gold text-charcoal shadow-sm'
                      : 'text-ivory/75 hover:text-ivory'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {displayedBrands.map((brand) => (
              <Link
                key={brand.id}
                to={`/brand/${brand.id}`}
                className="group p-5 bg-charcoal-light hover:bg-gold/15 rounded-2xl border border-charcoal-light hover:border-gold/50 transition-colors duration-200 text-center flex flex-col justify-center items-center space-y-2"
              >
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wide text-ivory group-hover:text-gold transition-colors">
                  {brand.name}
                </span>

                <span className="text-[10px] uppercase tracking-wider text-ivory/50">
                  {brand.origin}
                </span>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/brands"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-ivory text-charcoal hover:bg-gold hover:text-white rounded-full text-xs uppercase tracking-widest font-semibold transition-colors duration-200 shadow-md"
            >
              <span>Explore All Brand Showcases</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 4. AI-POWERED FRAGRANCE SUITE & PERSONALIZED PICKS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto space-y-10">
        <div className="bg-charcoal text-ivory rounded-3xl p-6 sm:p-10 border border-gold/30 shadow-xl space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-widest text-gold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>Fragrance Hub AI Intelligence</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                7 AI-Powered Olfactory Capabilities
              </h2>
              <p className="text-xs sm:text-sm text-ivory/70 mt-2 max-w-2xl">
                Every bottle is backed by machine-learning recommendations, skin chemistry modeling, NLP sentiment reviews, olfactory twin matching, and price forecasting.
              </p>
            </div>

            <Link
              to="/ai-studio"
              className="px-6 py-3 bg-gold hover:bg-gold-light text-charcoal rounded-full text-xs uppercase tracking-wider font-bold transition-colors inline-flex items-center gap-2 shrink-0"
            >
              <span>Open AI Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {AI_FEATURE_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group p-4 rounded-2xl bg-charcoal-light/80 hover:bg-gold/15 border border-ivory/10 hover:border-gold/50 transition-colors duration-200 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-gold/15 text-gold flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-ivory/40 group-hover:text-gold transform-gpu group-hover:translate-x-1 transition-[transform,color] duration-200" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-white group-hover:text-gold transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-ivory/65 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Personalized AI Picks Row */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-1">
                Live Machine Learning Match
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                Recommended For Your Taste Profile
              </h3>
            </div>
            <Link
              to="/dashboard"
              className="mt-2 sm:mt-0 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-gold transition-colors"
            >
              <span>Open My Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {aiRecommendedProducts.map(({ product, matchScore }) => (
              <ProductCard
                key={product.id}
                product={product}
                aiBadge={`${matchScore}% AI Match`}
              />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 5. TRENDING PERFUMES */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Most Coveted Fragrances
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Trending &amp; Most Loved
            </h2>
          </div>

          <Link
            to="/shop"
            className="mt-3 sm:mt-0 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-gold transition-colors"
          >
            <span>View All ({products.length}) Scents</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {trendingProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </RevealSection>

      {/* 6. MOOD BASED FRAGRANCE FINDER */}
      <RevealSection className="bg-gradient-to-b from-beige/20 via-ivory to-beige/20 py-16 sm:py-24 border-y border-luxury-border cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Signature Olfactory Innovation
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal">
              Shop According to Your Mood
            </h2>

            <p className="text-base sm:text-lg font-serif italic text-charcoal/70 mt-2">
              "How are you feeling today?"
            </p>
          </div>

          {/* Mood Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-12">
            {moods.map((mood) => (
              <MoodCard
                key={mood.id}
                mood={mood}
                isSelected={selectedHomeMood.id === mood.id}
                onSelect={handleSelectHomeMood}
              />
            ))}
          </div>

          {/* Mood Recommendation */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-luxury-border shadow-luxury">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-8 border-b border-luxury-border gap-4">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-gold block">
                  Olfactory Mood Analysis
                </span>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                  Matching Scents for: {selectedHomeMood.name}
                </h3>

                <p className="text-xs sm:text-sm text-charcoal/70 mt-1 max-w-xl">
                  {selectedHomeMood.whyItMatches}
                </p>
              </div>

              <Link
                to={`/mood-finder?mood=${selectedHomeMood.id}`}
                className="px-6 py-3 bg-charcoal text-ivory hover:bg-gold rounded-full text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-2 flex-shrink-0"
              >
                <span>Smart Mood &amp; Budget Finder</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Matching Products */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {moodMatchingProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                />
              ))}
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 7. FRAGRANCE MATCH QUIZ */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="relative rounded-3xl overflow-hidden bg-charcoal text-white p-8 sm:p-12 lg:p-16 border border-gold/30 shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase font-bold tracking-widest text-gold bg-gold/15 px-3 py-1 rounded-full border border-gold/30">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>Interactive Diagnostic Tool</span>
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Can't Decide? <br />
              <span className="text-gold italic font-normal">
                Take The Scent Match Quiz
              </span>
            </h2>

            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed font-light">
              Answer 7 curated questions about your scent family taste,
              occasion, intensity, and budget to receive a personalized
              fragrance profile synced directly to your AI Dashboard.
            </p>

            <div className="pt-2">
              <Link
                to="/quiz"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gold hover:bg-gold-light text-charcoal font-semibold text-xs uppercase tracking-widest rounded-full shadow-lg transition-colors duration-200"
              >
                <span>Start The 2-Minute Scent Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Decorative Background */}
          <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-25 hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=800&q=80"
              alt="Perfume Art"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </RevealSection>

      {/* 8. FRAGRANCE NOTES EXPLORER */}
      <RevealSection as="div" className="cv-auto">
        <NotesExplorer />
      </RevealSection>

      {/* 9. BEST SELLERS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="flex items-center justify-between mb-8 sm:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Hall of Fame
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              All-Time Best Sellers
            </h2>
          </div>

          <Link
            to="/shop?special=bestseller"
            className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-gold flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {bestsellerProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
            />
          ))}
        </div>
      </RevealSection>

      {/* 10. LUXURY & ARABIC COLLECTION */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-luxury-border shadow-sm flex flex-col justify-between">
            <div className="mb-6">
              <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                High Perfumery
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                Luxury Private Blends
              </h3>

              <p className="text-xs sm:text-sm text-charcoal/70 mt-1">
                Creed, Tom Ford Private Blend, and French Luxury Couture
                creations crafted with rare harvests.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {luxuryProducts.slice(0, 2).map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                />
              ))}
            </div>

            <Link
              to="/shop?category=Luxury"
              className="w-full py-3 bg-charcoal hover:bg-gold text-ivory text-xs uppercase tracking-wider font-semibold rounded-xl text-center transition-colors"
            >
              Explore Luxury Private Collection
            </Link>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-luxury-border shadow-sm flex flex-col justify-between">
            <div className="mb-6">
              <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                Middle Eastern Splendor
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                Arabic &amp; Oriental Perfumes
              </h3>

              <p className="text-xs sm:text-sm text-charcoal/70 mt-1">
                Lattafa, Rasasi, and Ajmal fragrances famous for
                rich oud, warm amber, and sweet praline.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {arabicProducts.slice(0, 2).map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                />
              ))}
            </div>

            <Link
              to="/shop?category=Arabic"
              className="w-full py-3 bg-charcoal hover:bg-gold text-ivory text-xs uppercase tracking-wider font-semibold rounded-xl text-center transition-colors"
            >
              Explore Royal Arabic Collection
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 11. CURATED COLLECTIONS BY BUDGET (₹300 TO LUXURY) */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Every Budget, Curated With Care
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Shop By Budget Collection
            </h2>
            <p className="text-xs sm:text-sm text-charcoal/65 mt-1 max-w-2xl">
              From ₹300 everyday Indian icons to mid-range signatures, premium artisanal blends, and high-end luxury houses.
            </p>
          </div>

          <Link
            to={`/shop?budget=${activeBudgetTier.id}`}
            className="text-xs uppercase tracking-widest font-semibold text-charcoal hover:text-gold flex items-center gap-1 transition-colors shrink-0"
          >
            <span>Explore {activeBudgetTier.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Budget Tier Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {BUDGET_TIERS.map((tier) => {
            const isSelected = tier.id === activeBudgetTier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedBudgetTierId(tier.id)}
                className={`text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? 'bg-charcoal text-ivory border-gold shadow-luxury'
                    : 'bg-white text-charcoal border-luxury-border hover:border-gold'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest block ${
                    isSelected ? 'text-gold' : 'text-gold-dark'
                  }`}
                >
                  {tier.range}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-bold mt-1">
                  {tier.label}
                </h3>
                <p
                  className={`text-[11px] mt-1.5 line-clamp-2 ${
                    isSelected ? 'text-ivory/75' : 'text-charcoal/60'
                  }`}
                >
                  {tier.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {activeBudgetTier.products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
            />
          ))}
        </div>
      </RevealSection>

      {/* 12. CUSTOMER REVIEWS */}
      <RevealSection className="bg-beige/25 py-16 sm:py-20 border-y border-luxury-border cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-gold block mb-2">
              Real Experiences
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Customer Reviews
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-luxury-border shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-charcoal/80 italic leading-relaxed">
                  "Fragrance Hub makes comparing Dior and Lattafa perfumes
                  side by side completely effortless. The Mood Finder
                  recommended Khamrah Eau de Parfum for cozy winter nights, and it is sheer magic!"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-luxury-border/50">
                <h5 className="font-serif font-bold text-charcoal text-sm">
                  Aarav Malhotra
                </h5>

                <span className="text-[11px] text-charcoal/50">
                  Verified Buyer • Mumbai
                </span>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-luxury-border shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-charcoal/80 italic leading-relaxed">
                  "I took the Scent Match Quiz hoping to find something
                  distinct from my usual sweet florals. It pointed me to
                  Baccarat Rouge 540 Extract and Burberry Goddess Eau de Parfum. The curated notes
                  breakdown is phenomenal!"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-luxury-border/50">
                <h5 className="font-serif font-bold text-charcoal text-sm">
                  Priya Sengupta
                </h5>

                <span className="text-[11px] text-charcoal/50">
                  Verified Buyer • Bangalore
                </span>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-luxury-border shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-charcoal/80 italic leading-relaxed">
                  "Finally, a true multi-brand marketplace that respects
                  the art of perfumery. The bottle size selector and note
                  pyramids gave me total clarity before purchasing."
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-luxury-border/50">
                <h5 className="font-serif font-bold text-charcoal text-sm">
                  Rohan Varma
                </h5>

                <span className="text-[11px] text-charcoal/50">
                  Verified Buyer • New Delhi
                </span>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 13. PERFUME DISCOVERY GUIDE */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-luxury-border shadow-sm">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-gold block">
              The Perfumer's Wisdom
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Perfume Discovery Guide &amp; Longevity Tips
            </h2>

            <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
              How to maximize sillage, store fine fragrances, and layer
              contrasting accords like a master nose.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            <div className="p-5 rounded-2xl bg-ivory border border-luxury-border/70 space-y-2">
              <span className="text-xs font-bold text-gold uppercase tracking-wider">
                Tip 01
              </span>

              <h4 className="font-serif text-lg font-bold text-charcoal">
                Hydrate Pulse Points
              </h4>

              <p className="text-xs text-charcoal/70 leading-relaxed">
                Fragrance molecules bond to lipids. Apply an unscented
                lotion or jojoba oil to wrists and neck before spraying
                to help fragrance last longer.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-ivory border border-luxury-border/70 space-y-2">
              <span className="text-xs font-bold text-gold uppercase tracking-wider">
                Tip 02
              </span>

              <h4 className="font-serif text-lg font-bold text-charcoal">
                Never Rub Wrists
              </h4>

              <p className="text-xs text-charcoal/70 leading-relaxed">
                Friction creates heat that may alter delicate top notes
                such as citrus and bergamot. Let the fragrance dry naturally.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-ivory border border-luxury-border/70 space-y-2">
              <span className="text-xs font-bold text-gold uppercase tracking-wider">
                Tip 03
              </span>

              <h4 className="font-serif text-lg font-bold text-charcoal">
                Store Away from Sunlight
              </h4>

              <p className="text-xs text-charcoal/70 leading-relaxed">
                UV rays and fluctuating humidity can affect fragrances.
                Keep your signature bottles in a cool, dark drawer or wardrobe.
              </p>
            </div>
          </div>
        </div>
      </RevealSection>

      </div>
    </div>
  );
};
