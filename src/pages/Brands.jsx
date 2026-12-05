import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { brands } from '../data/brands';
import { BrandCard } from '../components/BrandCard';
import { Search, MapPin } from 'lucide-react';

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.03
    }
  }
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 16
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

const cardAnimation = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.985
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

const origins = [
  'All',
  'India',
  'France',
  'Italy',
  'Middle East',
  'USA',
  'UK'
];

export const Brands = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState('All');

  const filteredBrands = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return brands.filter((brand) => {
      const matchesSearch =
        brand.name.toLowerCase().includes(q) ||
        brand.tagline.toLowerCase().includes(q) ||
        brand.origin.toLowerCase().includes(q);

      const matchesOrigin =
        selectedOrigin === 'All' ||
        (
          selectedOrigin === 'Middle East' &&
          (
            brand.origin.includes('Dubai') ||
            brand.origin.includes('UAE')
          )
        ) ||
        brand.origin.toLowerCase().includes(selectedOrigin.toLowerCase());

      return matchesSearch && matchesOrigin;
    });
  }, [searchTerm, selectedOrigin]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
      {/* HEADER */}
      <motion.div
        className="text-center max-w-2xl mx-auto mb-12 sm:mb-16"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.span
          variants={fadeUp}
          className="text-xs uppercase font-bold tracking-widest text-gold block mb-2"
        >
          Master Perfumers & Houses
        </motion.span>

        <motion.h1
          variants={fadeUp}
          className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal"
        >
          Explore Iconic Fragrance Brands
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="text-xs sm:text-sm text-charcoal/70 mt-3 leading-relaxed"
        >
          From beloved Indian everyday icons and artisanal botanical houses to historic Parisian couture and Dubai royal agarwood crafters, discover the story behind each signature label.
        </motion.p>
      </motion.div>

      {/* SEARCH & FILTER BAR */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.55,
          delay: 0.15,
          ease: [0.22, 1, 0.36, 1]
        }}
        className="bg-white p-4 sm:p-5 rounded-2xl border border-luxury-border shadow-sm mb-12 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        {/* BRAND SEARCH */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />

          <input
            type="text"
            placeholder="Search brand by name or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-ivory rounded-xl text-xs text-charcoal border border-luxury-border focus:outline-none focus:border-gold transition-colors duration-200"
          />
        </div>

        {/* ORIGIN FILTER */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-start sm:justify-end">
          <MapPin className="w-3.5 h-3.5 text-gold mr-1 hidden sm:inline" />

          {origins.map((origin) => (
            <button
              type="button"
              key={origin}
              onClick={() => setSelectedOrigin(origin)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-[transform,background-color,color,border-color] duration-200 active:scale-95 transform-gpu ${
                selectedOrigin === origin
                  ? 'bg-charcoal text-ivory border border-gold/50 shadow-sm'
                  : 'bg-ivory border border-luxury-border text-charcoal/70 hover:border-gold'
              }`}
            >
              {origin}
            </button>
          ))}
        </div>
      </motion.div>

      {/* BRANDS GRID */}
      <AnimatePresence mode="wait">
        {filteredBrands.length > 0 ? (
          <motion.div
            key={selectedOrigin}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            exit={{
              opacity: 0,
              y: 8,
              transition: { duration: 0.16 }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {filteredBrands.map((brand) => (
              <motion.div
                key={brand.id}
                variants={cardAnimation}
              >
                <BrandCard brand={brand} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="py-16 text-center bg-white rounded-2xl border border-luxury-border p-8 max-w-md mx-auto"
          >
            <h3 className="font-serif text-xl font-medium text-charcoal mb-2">
              No Brands Found
            </h3>

            <p className="text-xs text-charcoal/60 mb-4">
              No perfume house matches "{searchTerm}". Try clearing your search.
            </p>

            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedOrigin('All');
              }}
              className="px-5 py-2 bg-charcoal text-ivory text-xs rounded-full hover:bg-gold transition-colors font-medium"
            >
              Reset Brand Search
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
