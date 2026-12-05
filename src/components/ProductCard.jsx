import React, { useState, useCallback, memo } from 'react';
import { Star, ShoppingBag, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WishlistButton } from './WishlistButton';
import { QuickViewModal } from './QuickViewModal';
import { useCartActions } from '../context/CartContext';

export const ProductCard = memo(({ product, aiBadge = null }) => {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [hasMountedModal, setHasMountedModal] = useState(false);
  const { addToCart } = useCartActions();

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const handleAddToCart = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes ? product.sizes[0] : 100;
    addToCart(product, defaultSize, 1, true);
  }, [addToCart, product]);

  const handleQuickView = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setHasMountedModal(true);
    setIsQuickViewOpen(true);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setIsQuickViewOpen(false);
  }, []);

  return (
    <>
      <div className="group relative bg-white rounded-2xl overflow-hidden border border-luxury-border/80 shadow-card hover:-translate-y-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] card-gpu flex flex-col justify-between">
        {/* GPU-composited hover shadow layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl shadow-luxury-hover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Top Badges & Wishlist */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-ivory/50">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <img
              src={product.image}
              alt={product.name}
              width={400}
              height={533}
              className="w-full h-full object-cover object-center transform-gpu group-hover:scale-[1.06] transition-transform duration-700 ease-out"
              loading="lazy"
              decoding="async"
            />
          </Link>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
            {aiBadge && (
              <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-charcoal text-gold-light border border-gold/50 rounded-full shadow-sm">
                {aiBadge}
              </span>
            )}
            {product.bestseller && !aiBadge && (
              <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-charcoal text-ivory rounded-full shadow-sm">
                Bestseller
              </span>
            )}
            {product.newArrival && !aiBadge && (
              <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-gold text-white rounded-full shadow-sm">
                New Arrival
              </span>
            )}
            {discount > 0 && !product.bestseller && !aiBadge && (
              <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-rose-50 text-rose-700 border border-rose-200 rounded-full shadow-sm">
                {discount}% Off
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <div className="absolute top-3 right-3 z-10">
            <WishlistButton product={product} />
          </div>

          {/* Quick Actions (Slide up on hover) */}
          <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transform-gpu translate-y-3 group-hover:translate-y-0 transition-[opacity,transform] duration-300 ease-out">
            <button
              onClick={handleQuickView}
              className="flex-1 py-2.5 px-3 bg-white/95 text-charcoal hover:text-gold text-xs font-semibold rounded-xl shadow-md border border-luxury-border flex items-center justify-center gap-1.5 transition-colors duration-200"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick View</span>
            </button>
            <button
              onClick={handleAddToCart}
              className="p-2.5 bg-charcoal hover:bg-gold text-ivory rounded-xl shadow-md transition-colors duration-200 flex items-center justify-center"
              title="Add default size to cart"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Info */}
        <div className="relative p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <Link
                to={`/brand/${product.brandId}`}
                className="text-[11px] font-bold tracking-widest uppercase text-gold hover:text-charcoal transition-colors"
              >
                {product.brand}
              </Link>
              <span className="text-[11px] text-charcoal/50 font-medium">
                {product.category}
              </span>
            </div>

            <Link to={`/product/${product.id}`} className="group-hover:text-gold transition-colors">
              <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal line-clamp-1 leading-snug">
                {product.name}
              </h3>
            </Link>

            {/* Rating */}
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="flex items-center text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              </div>
              <span className="text-xs font-semibold text-charcoal">{product.rating}</span>
              <span className="text-[11px] text-charcoal/40">({product.reviews})</span>
              <span className="mx-1 text-charcoal/20">•</span>
              <span className="text-[11px] text-charcoal/60 truncate max-w-[100px]">
                {product.fragranceFamily}
              </span>
            </div>
          </div>

          {/* Pricing & Add to cart */}
          <div className="pt-2 border-t border-luxury-border/60 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-bold text-charcoal">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-xs text-charcoal/40 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-charcoal/50 block">Demo prices shown</span>
            </div>

            <button
              onClick={handleAddToCart}
              className="py-2 px-3 sm:px-3.5 bg-ivory hover:bg-charcoal text-charcoal hover:text-ivory border border-luxury-border hover:border-charcoal rounded-xl text-xs font-semibold tracking-wide transition-colors duration-200 flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lazy-mounted Quick View Modal */}
      {hasMountedModal && (
        <QuickViewModal
          product={product}
          isOpen={isQuickViewOpen}
          onClose={handleCloseQuickView}
        />
      )}
    </>
  );
});

ProductCard.displayName = 'ProductCard';
