import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, Search, X } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { brands } from '../data/brands';
import { ProductGrid } from '../components/ProductGrid';
import { FilterModal } from '../components/FilterModal';
import { motion } from 'framer-motion';

const INDIAN_BRAND_IDS = new Set(
  brands.filter((b) => b.origin.toLowerCase().includes('india')).map((b) => b.id)
);

const BUDGET_BOUNDS = {
  affordable: { minPrice: 300, maxPrice: 999 },
  'mid-range': { minPrice: 1000, maxPrice: 3999 },
  premium: { minPrice: 4000, maxPrice: 12000 },
  luxury: { minPrice: 12001, maxPrice: 40000 },
};

function parseBudgetParams(searchParams) {
  const budgetParam = (searchParams.get('budget') || '').toLowerCase();
  const preset = BUDGET_BOUNDS[budgetParam];
  const minPrice = searchParams.get('minPrice')
    ? Number(searchParams.get('minPrice'))
    : preset
    ? preset.minPrice
    : 300;
  const maxPrice = searchParams.get('maxPrice')
    ? Number(searchParams.get('maxPrice'))
    : preset
    ? preset.maxPrice
    : 40000;
  return { budget: preset ? budgetParam : '', minPrice, maxPrice };
}

export const Shop = () => {
  const { products, loading } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const searchKey = searchParams.toString();
  const [prevSearchKey, setPrevSearchKey] = useState(searchKey);

  const [filters, setFilters] = useState(() => {
    const { budget, minPrice, maxPrice } = parseBudgetParams(searchParams);
    return {
      gender: searchParams.get('gender') || '',
      brands: searchParams.get('brand') ? [searchParams.get('brand')] : [],
      category: searchParams.get('category') || '',
      families: searchParams.get('family') ? [searchParams.get('family')] : [],
      mood: searchParams.get('mood') || '',
      minPrice,
      maxPrice,
      budget,
      minRating: 0,
      search: searchParams.get('search') || '',
      special: searchParams.get('special') || ''
    };
  });

  const [sortBy, setSortBy] = useState('popularity');

  // Sync filters cleanly during render when URL search params change
  if (prevSearchKey !== searchKey) {
    setPrevSearchKey(searchKey);
    const { budget, minPrice, maxPrice } = parseBudgetParams(searchParams);
    const hasPriceParams =
      searchParams.has('minPrice') || searchParams.has('maxPrice') || searchParams.has('budget');
    setFilters(prev => ({
      ...prev,
      gender: searchParams.get('gender') || '',
      brands: searchParams.get('brand') ? [searchParams.get('brand')] : prev.brands,
      category: searchParams.get('category') || '',
      families: searchParams.get('family') ? [searchParams.get('family')] : prev.families,
      mood: searchParams.get('mood') || '',
      search: searchParams.get('search') || '',
      special: searchParams.get('special') || '',
      minPrice: hasPriceParams ? minPrice : prev.minPrice,
      maxPrice: hasPriceParams ? maxPrice : prev.maxPrice,
      budget: hasPriceParams ? budget : prev.budget,
    }));
  }

  const handleFilterChange = useCallback((key, value) => {
    if (key === 'budgetRange') {
      setFilters(prev => ({
        ...prev,
        minPrice: value.minPrice ?? 300,
        maxPrice: value.maxPrice ?? 40000,
        budget: value.budget ?? '',
      }));
      return;
    }
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({
      gender: '',
      brands: [],
      category: '',
      families: [],
      mood: '',
      minPrice: 300,
      maxPrice: 40000,
      budget: '',
      minRating: 0,
      search: '',
      special: ''
    });
    setSearchParams({});
  }, [setSearchParams]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(p => (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fragranceFamily.toLowerCase().includes(q) ||
        p.mood.toLowerCase().includes(q) ||
        p.topNotes.some(n => n.toLowerCase().includes(q)) ||
        p.heartNotes.some(n => n.toLowerCase().includes(q)) ||
        p.baseNotes.some(n => n.toLowerCase().includes(q))
      ));
    }

    if (filters.gender) {
      result = result.filter(p => p.gender.toLowerCase() === filters.gender.toLowerCase());
    }

    if (filters.brands && filters.brands.length > 0) {
      result = result.filter(p => filters.brands.includes(p.brand));
    }

    if (filters.category) {
      if (filters.category.toLowerCase() === 'indian perfumes' || filters.category.toLowerCase() === 'indian') {
        result = result.filter(p => INDIAN_BRAND_IDS.has(p.brandId));
      } else {
        result = result.filter(p => p.category.toLowerCase().includes(filters.category.toLowerCase()));
      }
    }

    if (filters.families && filters.families.length > 0) {
      result = result.filter(p => filters.families.includes(p.fragranceFamily));
    }

    if (filters.mood) {
      result = result.filter(p => p.mood.toLowerCase() === filters.mood.toLowerCase());
    }

    if (filters.minPrice > 300) {
      result = result.filter(p => p.price >= filters.minPrice);
    }

    if (filters.maxPrice < 40000) {
      result = result.filter(p => p.price <= filters.maxPrice);
    }

    if (filters.minRating > 0) {
      result = result.filter(p => p.rating >= filters.minRating);
    }

    if (filters.special === 'bestseller') {
      result = result.filter(p => p.bestseller);
    } else if (filters.special === 'newArrival') {
      result = result.filter(p => p.newArrival);
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
    } else {
      result.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0) || b.reviews - a.reviews);
    }

    return result;
  }, [products, filters, sortBy]);

  const hasPriceFilter = filters.minPrice > 300 || filters.maxPrice < 40000;

  const activeFilterCount =
    (filters.gender ? 1 : 0) +
    (filters.brands?.length || 0) +
    (filters.category ? 1 : 0) +
    (filters.families?.length || 0) +
    (filters.mood ? 1 : 0) +
    (hasPriceFilter ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.special ? 1 : 0) +
    (filters.search ? 1 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      {/* Page Title & Breadcrumb */}
      <div className="mb-8">
        <span className="text-xs uppercase font-bold tracking-widest text-gold block mb-1">
          Catalog & Collection
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal">
          Shop All Perfumes
        </h1>
        <p className="text-xs sm:text-sm text-charcoal/60 mt-1 max-w-2xl">
          Browse fragrances from ₹300 everyday Indian icons to mid-range favorites, Arabian ouds, and high-end international luxury houses.
        </p>
      </div>

      {/* Search & Sort Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-luxury-border shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Inline Search in Shop */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search catalog by perfume name, note, or brand..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full pl-10 pr-9 py-2 bg-ivory rounded-xl text-xs text-charcoal border border-luxury-border focus:outline-none focus:border-gold transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters Button & Sort Controls */}
        <div className="flex items-center justify-between md:justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            aria-expanded={isFilterModalOpen}
            aria-haspopup="dialog"
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors ${
              activeFilterCount > 0 || isFilterModalOpen
                ? 'bg-charcoal text-ivory border-gold/60 shadow-sm hover:bg-charcoal-light'
                : 'bg-ivory hover:bg-beige/40 text-charcoal border-luxury-border hover:border-gold'
            }`}
          >
            <SlidersHorizontal className={`w-3.5 h-3.5 ${activeFilterCount > 0 || isFilterModalOpen ? 'text-gold' : 'text-gold-dark'}`} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-charcoal text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-charcoal/40 hidden sm:inline" />
            <span className="text-xs text-charcoal/60 font-medium hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-ivory border border-luxury-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold cursor-pointer transition-colors"
            >
              <option value="popularity">Most Popular & Bestselling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Pills Bar (if any) */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs text-charcoal/50 font-medium">Active Filters:</span>
          {filters.gender && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Gender: {filters.gender}</span>
              <button onClick={() => handleFilterChange('gender', '')}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          {filters.category && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Category: {filters.category}</span>
              <button onClick={() => handleFilterChange('category', '')}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          {filters.brands?.map(b => (
            <span key={b} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Brand: {b}</span>
              <button onClick={() => handleFilterChange('brands', filters.brands.filter(item => item !== b))}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          ))}
          {filters.families?.map(f => (
            <span key={f} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Family: {f}</span>
              <button onClick={() => handleFilterChange('families', filters.families.filter(item => item !== f))}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          ))}
          {filters.mood && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Mood: {filters.mood}</span>
              <button onClick={() => handleFilterChange('mood', '')}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          {hasPriceFilter && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>
                {filters.minPrice > 300 && filters.maxPrice === 40000
                  ? `₹${filters.minPrice.toLocaleString('en-IN')}+`
                  : filters.minPrice > 300
                  ? `₹${filters.minPrice.toLocaleString('en-IN')} – ₹${filters.maxPrice.toLocaleString('en-IN')}`
                  : `Under ₹${filters.maxPrice.toLocaleString('en-IN')}`}
              </span>
              <button onClick={() => handleFilterChange('budgetRange', { minPrice: 300, maxPrice: 40000, budget: '' })}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          {filters.minRating > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>Rating: {filters.minRating}★+</span>
              <button onClick={() => handleFilterChange('minRating', 0)}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          {filters.special && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-charcoal text-ivory text-xs font-medium">
              <span>{filters.special === 'bestseller' ? 'Best Sellers' : 'New Arrivals'}</span>
              <button onClick={() => handleFilterChange('special', '')}>
                <X className="w-3 h-3 hover:text-gold" />
              </button>
            </span>
          )}
          <button
            onClick={handleResetFilters}
            className="text-xs text-rose-600 hover:underline font-semibold ml-2"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Filter Popup Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        totalResults={filteredProducts.length}
        activeFilterCount={activeFilterCount}
      />

      {/* Full-Width Product Grid Area */}
      <div className="w-full">
        <div className="mb-4 flex items-center justify-between text-xs text-charcoal/60">
          <span>Showing <strong>{filteredProducts.length}</strong> of {products.length} fragrances</span>
        </div>

        {loading && products.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-9 h-9 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-charcoal/60">Loading curated fragrances from database...</p>
          </div>
        ) : (
          <ProductGrid
            products={filteredProducts}
            onResetFilters={handleResetFilters}
            emptyMessage="No perfumes match the selected criteria."
          />
        )}
      </div>
    </motion.div>
  );
};
