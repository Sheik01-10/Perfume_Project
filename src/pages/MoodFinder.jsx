import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { moods } from '../data/moods';
import { useProducts } from '../context/ProductContext';
import { MoodCard } from '../components/MoodCard';
import { ProductCard } from '../components/ProductCard';
import { RevealSection } from '../components/Reveal';
import { findSmartFragrances } from '../utils/aiEngine';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';

const OCCASIONS = [
  'All',
  'Office & Boardroom',
  'Date Night & Romantic',
  'Party & Clubbing',
  'Wedding & Festive',
  'Everyday Signature',
  'Summer & Outdoors',
];

export const MoodFinder = () => {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const moodParam = searchParams.get('mood') || 'romantic';
  const [prevMoodParam, setPrevMoodParam] = useState(moodParam);

  const [selectedMood, setSelectedMood] = useState(
    () => moods.find((m) => m.id === moodParam) || moods[0]
  );
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const [maxBudget, setMaxBudget] = useState(40000);

  if (prevMoodParam !== moodParam) {
    setPrevMoodParam(moodParam);
    const found = moods.find((m) => m.id === moodParam);
    if (found) setSelectedMood(found);
  }

  const handleSelectMood = useCallback((mood) => {
    setSelectedMood(mood);
    setSearchParams({ mood: mood.id });
  }, [setSearchParams]);

  const smartMatches = useMemo(() => {
    return findSmartFragrances(products, {
      mood: selectedMood.name,
      occasion: selectedOccasion,
      maxBudget,
      gender: 'All',
      season: 'All',
    }).slice(0, 8);
  }, [products, selectedMood.name, selectedOccasion, maxBudget]);

  return (
    <div className="space-y-12 sm:space-y-16 pb-20 pt-4 sm:pt-8">
      {/* Header Banner */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold/15 border border-gold/30 text-charcoal text-xs font-semibold uppercase tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5 text-gold" />
          <span>Smart Fragrance Finder • Mood, Occasion &amp; Budget</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal tracking-tight">
          Shop According to Your Mood
        </h1>
        <p className="font-serif text-xl sm:text-2xl italic text-gold mt-2">
          "How are you feeling today?"
        </p>
        <p className="text-xs sm:text-sm text-charcoal/70 mt-3 max-w-xl mx-auto leading-relaxed">
          Fragrance is deeply tied to emotion. Combine your desired mood with occasion and budget filters for AI-ranked scent recommendations.
        </p>
      </header>

      {/* Mood Selector Grid (8 Moods) */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {moods.map((mood) => (
            <MoodCard
              key={mood.id}
              mood={mood}
              isSelected={selectedMood.id === mood.id}
              onSelect={handleSelectMood}
            />
          ))}
        </div>
      </RevealSection>

      {/* Active Mood Deep-Dive + Smart Occasion & Budget Controls */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-luxury-border shadow-luxury overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-luxury-border">
            <div className="lg:col-span-4 aspect-[4/3] sm:aspect-video lg:aspect-square rounded-2xl overflow-hidden bg-ivory shadow-sm">
              <img
                src={selectedMood.image}
                alt={selectedMood.name}
                width={600}
                height={600}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-charcoal text-ivory text-xs uppercase font-bold tracking-wider rounded-full">
                  Active Mood Aura
                </span>
                <span className="text-xs text-gold font-semibold uppercase tracking-wider">
                  {selectedMood.tagline}
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                {selectedMood.name} Fragrance Profile
              </h2>

              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed font-light">
                {selectedMood.description}
              </p>

              <div className="p-4 bg-beige/30 rounded-2xl border border-luxury-border space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-charcoal block">
                  Why These Notes Match This Mood:
                </span>
                <p className="text-xs text-charcoal/80 leading-relaxed">
                  {selectedMood.whyItMatches}
                </p>
              </div>

              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-charcoal/60 block mb-2">
                  Key Olfactory Notes in this Profile:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedMood.keyNotes.map((note, idx) => (
                    <span
                      key={`${selectedMood.id}-${note}-${idx}`}
                      className="px-3 py-1.5 bg-ivory border border-luxury-border rounded-xl text-xs font-medium text-charcoal flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 text-gold" />
                      <span>{note}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Smart Occasion & Budget Refiners */}
          <div className="py-6 border-b border-luxury-border grid grid-cols-1 md:grid-cols-2 gap-5 items-center bg-ivory/60 -mx-6 sm:-mx-10 px-6 sm:px-10">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5 mb-2">
                <Compass className="w-3.5 h-3.5 text-gold" />
                <span>Refine by Occasion</span>
              </label>
              <select
                value={selectedOccasion}
                onChange={(e) => setSelectedOccasion(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ === 'All' ? 'All Occasions' : occ}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                <span>Maximum Budget</span>
                <span className="text-gold-dark">
                  {maxBudget >= 40000 ? 'Any Budget (₹300 – ₹40,000)' : `Up to ₹${maxBudget.toLocaleString('en-IN')}`}
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={40000}
                step={100}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full accent-[#C4A46A] cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  { label: 'Under ₹1k', val: 1000 },
                  { label: 'Under ₹4k', val: 4000 },
                  { label: 'Under ₹12k', val: 12000 },
                  { label: 'All Budgets', val: 40000 },
                ].map((tier) => (
                  <button
                    key={tier.val}
                    type="button"
                    onClick={() => setMaxBudget(tier.val)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                      maxBudget === tier.val
                        ? 'bg-charcoal text-ivory border-gold'
                        : 'bg-white text-charcoal/70 border-luxury-border hover:border-gold'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Matching Product Grid */}
          <div className="pt-8 sm:pt-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
                  AI-Ranked Mood, Occasion &amp; Budget Matches
                </span>
                <h3 className="font-serif text-2xl font-bold text-charcoal">
                  Recommended Perfumes for {selectedMood.name} ({smartMatches.length})
                </h3>
              </div>

              <Link
                to={`/shop?mood=${encodeURIComponent(selectedMood.name)}`}
                className="text-xs uppercase font-semibold tracking-wider text-charcoal hover:text-gold transition-colors duration-200 inline-flex items-center gap-1"
              >
                <span>Filter in Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {smartMatches.map(({ product, score }) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  aiBadge={`${score}% Smart Fit`}
                />
              ))}
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  );
};
