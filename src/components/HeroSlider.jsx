import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './HeroSlider.css';

const HERO_SLIDES = [
  {
    id: 'art-of-fragrance',
    eyebrow: 'THE ART OF FRAGRANCE',
    title: 'Discover Your Signature',
    notes: 'Golden Neroli • Velvet Rose',
    alt: 'Sculpted arched glass luxury perfume bottle with spherical gold stopper on white marble with red garden roses and glowing golden halo',
    avif: '/images/hero/slide-2.avif',
    avifSm: '/images/hero/slide-2-sm.avif',
    webp: '/images/hero/slide-2.webp',
    webpSm: '/images/hero/slide-2-sm.webp',
  },
  {
    id: 'personal-collection',
    eyebrow: 'YOUR PERSONAL COLLECTION',
    title: 'A Scent to Remember',
    notes: 'Warm Amber • Crimson Rose',
    alt: 'Faceted crystal luxury perfume bottle with brushed champagne-gold cap on gold-veined white marble surrounded by red roses and a golden halo',
    avif: '/images/hero/slide-1.avif',
    avifSm: '/images/hero/slide-1-sm.avif',
    webp: '/images/hero/slide-1.webp',
    webpSm: '/images/hero/slide-1-sm.webp',
  },
  {
    id: 'timeless-elegance',
    eyebrow: 'LUXURY IN EVERY DROP',
    title: 'Timeless Elegance',
    notes: 'Honeyed Oud • Damascus Rose',
    alt: 'Art-deco cut-crystal octagonal perfume flacon with brushed gold cap resting on golden-veined white marble framed by crimson roses',
    avif: '/images/hero/slide-3.avif',
    avifSm: '/images/hero/slide-3-sm.avif',
    webp: '/images/hero/slide-3.webp',
    webpSm: '/images/hero/slide-3-sm.webp',
  },
  {
    id: 'haute-parfumerie',
    eyebrow: 'HIGH PERFUMERY',
    title: 'Luminous Reserve',
    notes: 'Champagne Musk • Red Petal',
    alt: 'Minimalist cylindrical crystal perfume bottle with fluted champagne-gold cap on gold-veined white marble surrounded by deep red roses',
    avif: '/images/hero/slide-4.avif',
    avifSm: '/images/hero/slide-4-sm.avif',
    webp: '/images/hero/slide-4.webp',
    webpSm: '/images/hero/slide-4-sm.webp',
  },
];

const AUTOPLAY_INTERVAL_MS = 5000;
const INTERACTION_RESUME_DELAY_MS = 7000;
const SWIPE_THRESHOLD_PX = 40;

export const HeroSlider = memo(({ onSlideChange }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Start by mounting only slide 0 so off-screen slides lazy-load after initial paint
  const [loadedIndices, setLoadedIndices] = useState(() => [0]);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);

  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  const totalSlides = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[currentSlide];

  const markLoaded = useCallback((index) => {
    setLoadedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }, []);

  // Notify parent backdrop when active slide changes
  useEffect(() => {
    onSlideChange?.(currentSlide);
  }, [currentSlide, onSlideChange]);

  // Ensure current slide is marked loaded and lazily warm the upcoming slide
  useEffect(() => {
    markLoaded(currentSlide);
    const nextIndex = (currentSlide + 1) % totalSlides;
    const timer = setTimeout(() => {
      markLoaded(nextIndex);
    }, 900);

    return () => clearTimeout(timer);
  }, [currentSlide, totalSlides, markLoaded]);

  // Clear temporary pause timer on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const pauseAfterInteraction = useCallback(() => {
    setIsUserPaused(true);
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      setIsUserPaused(false);
    }, INTERACTION_RESUME_DELAY_MS);
  }, []);

  // Pause autoplay & ambient CSS animations when scrolled out of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInViewport(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Autoplay loop — pauses on hover, focus, user interaction, offscreen, or reduced motion
  useEffect(() => {
    if (isHovered || isFocused || isUserPaused || !isInViewport || shouldReduceMotion) {
      return undefined;
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isHovered, isFocused, isUserPaused, isInViewport, shouldReduceMotion, totalSlides]);

  const goToSlide = useCallback(
    (index) => {
      markLoaded(index);
      setCurrentSlide(index);
      pauseAfterInteraction();
    },
    [markLoaded, pauseAfterInteraction]
  );

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => {
      const next = (prev + 1) % totalSlides;
      markLoaded(next);
      return next;
    });
    pauseAfterInteraction();
  }, [totalSlides, markLoaded, pauseAfterInteraction]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => {
      const prevIdx = prev === 0 ? totalSlides - 1 : prev - 1;
      markLoaded(prevIdx);
      return prevIdx;
    });
    pauseAfterInteraction();
  }, [totalSlides, markLoaded, pauseAfterInteraction]);

  const handleTouchStart = useCallback((e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartXRef.current === null) return;
      const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
      const deltaX = endX - touchStartXRef.current;
      touchStartXRef.current = null;

      if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
      if (deltaX < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    },
    [nextSlide, prevSlide]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      }
    },
    [nextSlide, prevSlide]
  );

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Luxury perfume showcase"
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      className={`hero-slider-frame relative rounded-[2rem] overflow-hidden select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory ${
        !isInViewport ? 'hero-animations-paused' : ''
      }`}
    >
      {/* 4:5 Cinematic Portrait Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {/* Smooth Crossfade Image Stack (only mounted slides render in DOM) */}
        {HERO_SLIDES.map((slide, index) => {
          if (!loadedIndices.includes(index)) return null;
          const isActive = currentSlide === index;

          return (
            <motion.div
              key={slide.id}
              initial={false}
              animate={{ opacity: isActive ? 1 : 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.15 : 0.85,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-hidden={!isActive}
              className={`absolute inset-0 will-change-[opacity] ${
                isActive ? 'z-[2]' : 'z-[1] pointer-events-none'
              }`}
            >
              <picture className="block w-full h-full">
                <source
                  type="image/avif"
                  srcSet={`${slide.avifSm} 560w, ${slide.avif} 896w`}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 448px, 500px"
                />
                <source
                  type="image/webp"
                  srcSet={`${slide.webpSm} 560w, ${slide.webp} 896w`}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 448px, 500px"
                />
                <img
                  src={slide.webp}
                  alt={slide.alt}
                  width={896}
                  height={1200}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  decoding="async"
                  draggable={false}
                  className={`w-full h-full object-cover object-[54%_52%] ${
                    isActive && !shouldReduceMotion ? 'hero-slide-zoom' : ''
                  }`}
                />
              </picture>
            </motion.div>
          );
        })}

        {/* Soft Golden Floating Studio Light Effects */}
        <div
          aria-hidden="true"
          className="hero-golden-glow pointer-events-none absolute -top-12 right-4 w-56 h-56 sm:w-72 sm:h-72 rounded-full z-10"
        />
        <div
          aria-hidden="true"
          className="hero-golden-ring pointer-events-none absolute top-[18%] right-[8%] w-44 h-44 sm:w-56 sm:h-56 rounded-full z-10"
        />

        {/* Subtle Light-Cream Scrims for HTML Typography & Controls */}
        <div
          aria-hidden="true"
          className="hero-text-scrim pointer-events-none absolute inset-0 z-10"
        />
        <div
          aria-hidden="true"
          className="hero-bottom-scrim pointer-events-none absolute inset-x-0 bottom-0 h-24 z-10"
        />

        {/* HTML Editorial Text Overlay (Upper-Left Ivory Negative Space) */}
        <div className="absolute top-6 left-5 right-16 sm:top-8 sm:left-7 sm:right-20 z-20 pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[230px] sm:max-w-[270px] space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="h-[1px] w-5 bg-gold-dark/80 inline-block" />
                <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-dark">
                  {activeSlide.eyebrow}
                </p>
              </div>

              <h2 className="font-serif text-xl sm:text-2xl xl:text-[28px] font-bold text-charcoal leading-[1.15] tracking-tight">
                {activeSlide.title}
              </h2>

              <p className="text-[11px] sm:text-xs font-medium text-charcoal/70 tracking-wide">
                {activeSlide.notes}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Previous Navigation Button */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous perfume slide"
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-ivory/90 hover:bg-gold text-charcoal hover:text-ivory border border-gold/35 hover:border-gold flex items-center justify-center shadow-md transition-[transform,background-color,border-color,color] duration-200 active:scale-95 transform-gpu"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Next Navigation Button */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next perfume slide"
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-ivory/90 hover:bg-gold text-charcoal hover:text-ivory border border-gold/35 hover:border-gold flex items-center justify-center shadow-md transition-[transform,background-color,border-color,color] duration-200 active:scale-95 transform-gpu"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Pagination Dots */}
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3.5 py-2 rounded-full bg-ivory/90 border border-gold/25 shadow-sm"
          role="tablist"
          aria-label="Choose a hero slide"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isActive = currentSlide === index;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View slide ${index + 1}: ${slide.title}`}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-[width,background-color] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isActive
                    ? 'w-7 bg-gold shadow-sm'
                    : 'w-2 bg-charcoal/25 hover:bg-gold-light'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
});

HeroSlider.displayName = 'HeroSlider';
