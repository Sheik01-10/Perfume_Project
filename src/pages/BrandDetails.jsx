import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { brands } from '../data/brands';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';

import {
  ArrowLeft,
  MapPin,
  Calendar,
  Award
} from 'lucide-react';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.035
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
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

const productVariants = {
  hidden: {
    opacity: 0,
    y: 16
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export const BrandDetails = () => {
  const { brandId } = useParams();
  const { products } = useProducts();
  const [selectedGender, setSelectedGender] = useState('All');

  const brand = useMemo(
    () => brands.find(b => b.id === brandId) || brands[0],
    [brandId]
  );

  const brandProducts = useMemo(() => (
    products.filter(
      p =>
        p.brandId === brand.id ||
        p.brand.toLowerCase() === brand.name.toLowerCase()
    )
  ), [products, brand.id, brand.name]);

  const displayedProducts = useMemo(() => (
    selectedGender === 'All'
      ? brandProducts
      : brandProducts.filter(
          p => p.gender.toLowerCase() === selectedGender.toLowerCase()
        )
  ), [brandProducts, selectedGender]);

  return (
    <div className="space-y-12 pb-16">
      {/* BRAND HERO BANNER */}
      <section className="relative bg-charcoal text-white py-16 sm:py-24 overflow-hidden border-b border-charcoal-light">
        {/* Background Image */}
        <motion.div
          className="absolute inset-0 opacity-25 will-change-transform"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.25 }}
          transition={{
            duration: 1.1,
            ease: [0.22, 1, 0.36, 1]
          }}
        >
          <img
            src={brand.image}
            alt={brand.name}
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/80 to-transparent" />

        {/* Hero Content */}
        <motion.div
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeUp}>
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-gold hover:text-white mb-6 font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Perfume Houses</span>
            </Link>
          </motion.div>

          <motion.div
            className="max-w-3xl space-y-4"
            variants={containerVariants}
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap items-center gap-4 text-xs text-gold font-semibold uppercase tracking-wider"
            >
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {brand.origin}
              </span>

              <span>•</span>

              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Est. {brand.founded}
              </span>

              <span>•</span>

              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {brandProducts.length} Signature Creations
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ivory"
            >
              {brand.name}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg font-serif italic text-gold-light"
            >
              "{brand.tagline}"
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="text-xs sm:text-sm text-ivory/80 leading-relaxed font-light pt-2 max-w-2xl"
            >
              {brand.description}
            </motion.p>
          </motion.div>
        </motion.div>
      </section>

      {/* BRAND PRODUCTS CATALOG */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="visible"
        viewport={{
          once: true,
          amount: 0.08
        }}
        variants={containerVariants}
      >
        {/* Catalog Header */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-luxury-border gap-4 mb-8"
        >
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              {brand.name} Fragrance Line
            </h2>

            <span className="text-xs text-charcoal/60">
              Showing {displayedProducts.length} perfumes
            </span>
          </div>

          {/* Gender Filter Tabs */}
          <div className="flex gap-2">
            {['All', 'Men', 'Women', 'Unisex'].map(g => (
              <button
                type="button"
                key={g}
                onClick={() => setSelectedGender(g)}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-[transform,background-color,color,border-color] duration-200 active:scale-95 transform-gpu ${
                  selectedGender === g
                    ? 'bg-charcoal text-ivory border border-gold/40 shadow-sm'
                    : 'bg-white border border-luxury-border text-charcoal/70 hover:border-gold'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Products Grid */}
        <AnimatePresence mode="wait">
          {displayedProducts.length > 0 ? (
            <motion.div
              key={selectedGender}
              initial="hidden"
              animate="visible"
              exit={{
                opacity: 0,
                y: 8,
                transition: { duration: 0.16 }
              }}
              variants={containerVariants}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
            >
              {displayedProducts.map(p => (
                <motion.div
                  key={p.id}
                  variants={productVariants}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="py-12 text-center bg-white rounded-2xl border border-luxury-border p-6 max-w-md mx-auto"
            >
              <p className="text-sm text-charcoal/70">
                No fragrances under category "{selectedGender}".
              </p>

              <button
                onClick={() => setSelectedGender('All')}
                className="mt-3 px-4 py-2 bg-charcoal text-ivory text-xs rounded-full hover:bg-gold transition-colors"
              >
                Show All {brand.name} Perfumes
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
};
