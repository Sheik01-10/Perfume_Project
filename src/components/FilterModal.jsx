import React, { useState, useMemo, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw, Star, SlidersHorizontal, Search, Check } from 'lucide-react';
import { brands } from '../data/brands';

const categoriesList = [
  "Indian Perfumes",
  "Men's Perfumes",
  "Women's Perfumes",
  "Unisex Fragrances",
  "Luxury Perfumes",
  "Arabic Perfumes",
  "Fresh Fragrances"
];

const BUDGET_TIERS = [
  { id: 'affordable', label: 'Affordable', range: '₹300 – ₹999', min: 300, max: 999 },
  { id: 'mid-range', label: 'Mid-Range', range: '₹1,000 – ₹3,999', min: 1000, max: 3999 },
  { id: 'premium', label: 'Premium', range: '₹4,000 – ₹12,000', min: 4000, max: 12000 },
  { id: 'luxury', label: 'Luxury', range: '₹12,001+', min: 12001, max: 40000 }
];

const familiesList = [
  "Fresh",
  "Woody",
  "Amber",
  "Floral",
  "Gourmand",
  "Aromatic",
  "Citrus"
];

const moodsList = [
  "Confident & Bold",
  "Romantic",
  "Relaxed & Calm",
  "Fresh & Energetic",
  "Mysterious",
  "Elegant",
  "Happy",
  "Cozy"
];

export const FilterModal = memo(({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  onResetFilters,
  totalResults = 0,
  activeFilterCount = 0
}) => {
  const [brandSearch, setBrandSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleCategoryToggle = (cat) => {
    onFilterChange('category', filters.category === cat ? '' : cat);
  };

  const handleBrandToggle = (brandName) => {
    const current = filters.brands || [];
    if (current.includes(brandName)) {
      onFilterChange('brands', current.filter((b) => b !== brandName));
    } else {
      onFilterChange('brands', [...current, brandName]);
    }
  };

  const handleFamilyToggle = (family) => {
    const current = filters.families || [];
    if (current.includes(family)) {
      onFilterChange('families', current.filter((f) => f !== family));
    } else {
      onFilterChange('families', [...current, family]);
    }
  };

  const handleMoodToggle = (mood) => {
    onFilterChange('mood', filters.mood === mood ? '' : mood);
  };

  const handleRatingChange = (rating) => {
    onFilterChange('minRating', filters.minRating === rating ? 0 : rating);
  };

  const filteredBrandsList = useMemo(() => {
    const q = brandSearch.toLowerCase().trim();
    if (!q) return brands;
    return brands.filter(
      (b) => b.name.toLowerCase().includes(q) || b.origin.toLowerCase().includes(q)
    );
  }, [brandSearch]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/60 backdrop-blur-[2px]"
          />

          {/* Popup Panel */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full sm:max-w-4xl max-h-[90vh] sm:max-h-[86vh] bg-ivory rounded-t-3xl sm:rounded-3xl border border-luxury-border shadow-2xl flex flex-col overflow-hidden will-change-transform"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 sm:py-5 bg-white border-b border-luxury-border flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold-dark">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id="filter-modal-title" className="font-serif text-lg sm:text-xl font-bold text-charcoal">
                      Filter Fragrances
                    </h2>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-beige/60 text-charcoal font-semibold">
                      {totalResults} Results
                    </span>
                  </div>
                  <p className="text-[11px] text-charcoal/55 hidden sm:block">
                    Refine by audience, budget, brand, category, scent family, mood, and rating
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal/70 hover:text-gold hover:bg-ivory border border-luxury-border flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset ({activeFilterCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close filters"
                  className="p-2 rounded-full hover:bg-beige/40 text-charcoal/70 hover:text-charcoal transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6"
            >
              {/* Row 1: Target Audience & Budget/Price */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Target Audience / Gender & Rating */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Target Audience / Gender
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {['All', 'Men', 'Women', 'Unisex'].map((g) => {
                        const active = g === 'All' ? !filters.gender : filters.gender === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => onFilterChange('gender', g === 'All' ? '' : g)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors duration-200 ${
                              active
                                ? 'bg-charcoal text-ivory shadow-sm'
                                : 'bg-ivory border border-luxury-border text-charcoal/80 hover:border-gold'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Rating */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Customer Rating
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[0, 4.5, 4.7, 4.8].map((starVal) => {
                        const active = (filters.minRating || 0) === starVal;
                        return (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() =>
                              starVal === 0
                                ? onFilterChange('minRating', 0)
                                : handleRatingChange(starVal)
                            }
                            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors duration-200 ${
                              active
                                ? 'bg-charcoal text-ivory shadow-sm'
                                : 'bg-ivory border border-luxury-border text-charcoal/80 hover:border-gold'
                            }`}
                          >
                            {starVal === 0 ? (
                              <span>Any</span>
                            ) : (
                              <>
                                <span>{starVal}</span>
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span>+</span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Budget Collections & Price Range */}
                <div className="lg:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Budget &amp; Price Range
                    </h3>
                    <span className="text-xs font-bold text-gold-dark">
                      ₹{(filters.minPrice ?? 300).toLocaleString('en-IN')} – ₹
                      {filters.maxPrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Budget Collection Presets */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {BUDGET_TIERS.map((tier) => {
                      const isActive =
                        filters.minPrice === tier.min && filters.maxPrice === tier.max;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => {
                            if (isActive) {
                              onFilterChange('budgetRange', {
                                minPrice: 300,
                                maxPrice: 40000,
                                budget: '',
                              });
                            } else {
                              onFilterChange('budgetRange', {
                                minPrice: tier.min,
                                maxPrice: tier.max,
                                budget: tier.id,
                              });
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-colors duration-200 ${
                            isActive
                              ? 'border-gold bg-charcoal text-ivory shadow-sm'
                              : 'border-luxury-border bg-ivory/70 text-charcoal hover:border-gold'
                          }`}
                        >
                          <span className="block text-[11px] font-bold leading-tight">
                            {tier.label}
                          </span>
                          <span
                            className={`block text-[10px] mt-0.5 ${
                              isActive ? 'text-gold-light' : 'text-charcoal/60'
                            }`}
                          >
                            {tier.range}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Range Slider */}
                  <div className="space-y-2 pt-1">
                    <input
                      type="range"
                      min="300"
                      max="40000"
                      step="100"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        onFilterChange('budgetRange', {
                          minPrice: 300,
                          maxPrice: Number(e.target.value),
                          budget: '',
                        })
                      }
                      aria-label="Maximum price"
                      className="w-full accent-gold h-1.5 bg-beige rounded-lg cursor-pointer"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[500, 1000, 4000, 12000, 40000].map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() =>
                            onFilterChange('budgetRange', {
                              minPrice: 300,
                              maxPrice: tier,
                              budget: '',
                            })
                          }
                          className={`text-[11px] flex-1 min-w-[54px] py-1.5 rounded-lg border text-center font-medium transition-colors duration-200 ${
                            filters.minPrice === 300 && filters.maxPrice === tier
                              ? 'border-gold bg-gold/15 text-charcoal font-semibold'
                              : 'border-luxury-border text-charcoal/65 hover:border-gold'
                          }`}
                        >
                          {tier === 40000
                            ? 'All'
                            : tier < 1000
                            ? `≤ ₹${tier}`
                            : `≤ ₹${tier / 1000}k`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Category & Fragrance Family */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Category */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Category
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {categoriesList.map((cat) => {
                      const active = filters.category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleCategoryToggle(cat)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors duration-200 flex items-center gap-1.5 ${
                            active
                              ? 'bg-charcoal text-ivory shadow-sm'
                              : 'bg-ivory border border-luxury-border text-charcoal/80 hover:border-gold'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 text-gold" />}
                          <span>{cat}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fragrance Family */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Fragrance Family
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {familiesList.map((family) => {
                      const active = filters.families?.includes(family);
                      return (
                        <button
                          key={family}
                          type="button"
                          onClick={() => handleFamilyToggle(family)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 ${
                            active
                              ? 'bg-charcoal text-ivory shadow-sm'
                              : 'bg-ivory border border-luxury-border text-charcoal/80 hover:border-gold'
                          }`}
                        >
                          {family}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 3: Brands Multi-Select & Mood */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Brands */}
                <div className="lg:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                      Brands ({filters.brands?.length || 0} selected)
                    </h3>
                    <div className="relative w-full sm:w-52">
                      <Search className="w-3.5 h-3.5 text-charcoal/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search brand or country..."
                        value={brandSearch}
                        onChange={(e) => setBrandSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-ivory border border-luxury-border rounded-xl focus:outline-none focus:border-gold"
                      />
                    </div>
                  </div>

                  <div
                    data-lenis-prevent
                    className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1"
                  >
                    {filteredBrandsList.map((brand) => {
                      const checked = filters.brands?.includes(brand.name);
                      return (
                        <label
                          key={brand.id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer select-none transition-colors ${
                            checked
                              ? 'bg-gold/10 border-gold text-charcoal font-semibold'
                              : 'bg-ivory/60 border-luxury-border/70 text-charcoal/80 hover:border-gold'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleBrandToggle(brand.name)}
                              className="rounded border-luxury-border text-gold focus:ring-gold accent-gold w-3.5 h-3.5 shrink-0"
                            />
                            <span className="truncate">{brand.name}</span>
                          </div>
                          <span className="text-[10px] text-charcoal/45 shrink-0">
                            {brand.origin.split(',').pop().trim()}
                          </span>
                        </label>
                      );
                    })}
                    {filteredBrandsList.length === 0 && (
                      <p className="text-xs text-charcoal/50 py-4 col-span-2 text-center">
                        No brand matches "{brandSearch}".
                      </p>
                    )}
                  </div>
                </div>

                {/* Mood & Aura */}
                <div className="lg:col-span-5 bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border/80 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Mood &amp; Aura
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {moodsList.map((mood) => {
                      const active = filters.mood === mood;
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => handleMoodToggle(mood)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors duration-200 flex items-center gap-1.5 ${
                            active
                              ? 'bg-gold/20 text-charcoal font-semibold border border-gold'
                              : 'bg-ivory border border-luxury-border text-charcoal/75 hover:border-gold'
                          }`}
                        >
                          <span>{mood}</span>
                          {active && <Check className="w-3 h-3 text-gold-dark" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-7 py-4 bg-white border-t border-luxury-border flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-charcoal/70 hover:text-charcoal hover:bg-ivory border border-luxury-border transition-colors"
              >
                Clear All
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial sm:min-w-[240px] py-2.5 px-6 bg-charcoal hover:bg-gold text-ivory hover:text-charcoal text-xs uppercase tracking-wider font-semibold rounded-xl shadow-sm transition-colors duration-200"
              >
                Show {totalResults} {totalResults === 1 ? 'Fragrance' : 'Fragrances'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});

FilterModal.displayName = 'FilterModal';
