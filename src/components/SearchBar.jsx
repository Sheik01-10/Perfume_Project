import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { motion, AnimatePresence } from 'framer-motion';

const POPULAR_SEARCHES = [
  "Fogg",
  "Skinn by Titan",
  "Bella Vita",
  "Wild Stone",
  "Dior Sauvage",
  "Tom Ford Oud Wood",
  "Lattafa Khamrah",
  "Bombay Perfumery"
];

const RECENT_KEY = 'fragrance_hub_recent_searches';

export const SearchBar = ({ isOpen, onClose, isInline = false }) => {
  const { products } = useProducts();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : ["Sauvage", "Oud Wood", "Libre"];
    } catch {
      return ["Sauvage", "Oud Wood", "Libre"];
    }
  });

  const navigate = useNavigate();
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const saveRecent = (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter(s => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearchSubmit = (searchTerm) => {
    const term = searchTerm || query;
    if (!term.trim()) return;
    saveRecent(term);
    if (onClose) onClose();
    navigate(`/shop?search=${encodeURIComponent(term.trim())}`);
  };

  const handleSelectProduct = (productId) => {
    if (onClose) onClose();
    navigate(`/product/${productId}`);
  };

  const matchingProducts = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length <= 1) return [];
    const q = trimmed.toLowerCase();
    return products.filter(p => (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.fragranceFamily.toLowerCase().includes(q) ||
      p.mood.toLowerCase().includes(q) ||
      p.topNotes.some(n => n.toLowerCase().includes(q)) ||
      p.heartNotes.some(n => n.toLowerCase().includes(q)) ||
      p.baseNotes.some(n => n.toLowerCase().includes(q))
    )).slice(0, 4);
  }, [products, query]);

  const content = (
    <div ref={containerRef} className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl border border-luxury-border overflow-hidden">
      {/* Search Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearchSubmit();
        }}
        className="flex items-center px-5 py-4 border-b border-luxury-border"
      >
        <Search className="w-5 h-5 text-gold mr-3 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by perfume, brand, fragrance notes (e.g. Vanilla, Oud), mood..."
          className="w-full bg-transparent text-sm sm:text-base text-charcoal focus:outline-none placeholder:text-charcoal/40 font-sans"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="p-1 text-charcoal/40 hover:text-charcoal mr-2 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal/60 hover:text-charcoal px-2 py-1 bg-ivory rounded-lg ml-1 transition-colors"
          >
            Esc
          </button>
        )}
      </form>

      {/* Dropdown Body */}
      <div className="p-5 max-h-[70vh] overflow-y-auto space-y-5">
        {query.trim().length > 1 ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-charcoal/50 font-semibold">
                Matching Fragrances ({matchingProducts.length})
              </span>
              <button
                type="button"
                onClick={() => handleSearchSubmit()}
                className="text-xs text-gold hover:underline font-medium flex items-center gap-1"
              >
                <span>View all results</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {matchingProducts.length > 0 ? (
              <div className="space-y-2">
                {matchingProducts.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => handleSelectProduct(prod.id)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-ivory cursor-pointer transition-colors border border-transparent hover:border-luxury-border"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      loading="lazy"
                      decoding="async"
                      className="w-12 h-14 object-cover rounded-lg bg-beige/20 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-gold">
                        {prod.brand}
                      </span>
                      <h5 className="text-sm font-medium text-charcoal truncate">
                        {prod.name}
                      </h5>
                      <span className="text-xs text-charcoal/50 block">
                        ₹{prod.price.toLocaleString('en-IN')} • {prod.fragranceFamily}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-charcoal/30 flex-shrink-0" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-charcoal/70">
                  No fragrance found for "<strong>{query}</strong>".
                </p>
                <p className="text-xs text-charcoal/40 mt-1">
                  Try searching for notes like "Amber", "Bergamot" or brands like "Dior" or "Lattafa".
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-charcoal/50 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Recent Searches</span>
                  </div>
                  <button
                    onClick={() => {
                      setRecentSearches([]);
                      localStorage.removeItem(RECENT_KEY);
                    }}
                    className="text-[11px] text-charcoal/40 hover:text-rose-600 transition-colors"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearchSubmit(term)}
                      className="px-3 py-1.5 bg-ivory hover:bg-beige/50 text-charcoal text-xs rounded-lg border border-luxury-border transition-colors flex items-center gap-1.5"
                    >
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Searches */}
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-charcoal/50 font-semibold mb-2">
                <TrendingUp className="w-3.5 h-3.5 text-gold" />
                <span>Trending Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSearchSubmit(term)}
                    className="px-3 py-1.5 bg-white hover:bg-charcoal hover:text-ivory text-charcoal text-xs rounded-lg border border-luxury-border transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  if (isInline) {
    return content;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-12">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/60"
          />

          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto pt-10 will-change-transform"
          >
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
