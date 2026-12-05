import React, { memo, useState, useEffect, useCallback } from 'react';
import './HomeEditorialBackground.css';

const HERO_BACKDROP_SLIDES = [
  {
    id: 'bg-slide-1',
    avif: '/images/hero/editorial-bg.avif',
    avifSm: '/images/hero/editorial-bg-sm.avif',
    webp: '/images/hero/editorial-bg.webp',
    webpSm: '/images/hero/editorial-bg-sm.webp',
  },
  {
    id: 'bg-slide-2',
    avif: '/images/hero/editorial-bg-2.avif',
    avifSm: '/images/hero/editorial-bg-2-sm.avif',
    webp: '/images/hero/editorial-bg-2.webp',
    webpSm: '/images/hero/editorial-bg-2-sm.webp',
  },
  {
    id: 'bg-slide-3',
    avif: '/images/hero/editorial-bg-3.avif',
    avifSm: '/images/hero/editorial-bg-3-sm.avif',
    webp: '/images/hero/editorial-bg-3.webp',
    webpSm: '/images/hero/editorial-bg-3-sm.webp',
  },
  {
    id: 'bg-slide-4',
    avif: '/images/hero/editorial-bg-4.avif',
    avifSm: '/images/hero/editorial-bg-4-sm.avif',
    webp: '/images/hero/editorial-bg-4.webp',
    webpSm: '/images/hero/editorial-bg-4-sm.webp',
  },
];

/**
 * Hero-specific Soft Luxury Editorial backdrop synchronized with HeroSlider.
 * Pure CSS opacity crossfade on GPU layers (zero JS animation ticks).
 */
export const HeroEditorialBackdrop = memo(({ activeSlide = 0 }) => {
  const [loadedIndices, setLoadedIndices] = useState(() => [0]);
  const totalSlides = HERO_BACKDROP_SLIDES.length;
  const safeSlide = activeSlide % totalSlides;

  const markLoaded = useCallback((index) => {
    setLoadedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }, []);

  useEffect(() => {
    markLoaded(safeSlide);
    const nextIndex = (safeSlide + 1) % totalSlides;
    const timer = setTimeout(() => {
      markLoaded(nextIndex);
    }, 900);

    return () => clearTimeout(timer);
  }, [safeSlide, totalSlides, markLoaded]);

  return (
    <div className="hero-editorial-backdrop" aria-hidden="true">
      {HERO_BACKDROP_SLIDES.map((slide, index) => {
        if (!loadedIndices.includes(index)) return null;
        const isActive = safeSlide === index;

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out transform-gpu ${
              isActive ? 'opacity-100 z-[2]' : 'opacity-0 z-[1]'
            }`}
          >
            <picture className="block w-full h-full">
              <source
                type="image/avif"
                srcSet={`${slide.avifSm} 960w, ${slide.avif} 1600w`}
                sizes="100vw"
              />
              <source
                type="image/webp"
                srcSet={`${slide.webpSm} 960w, ${slide.webp} 1600w`}
                sizes="100vw"
              />
              <img
                src={slide.webp}
                alt=""
                width={1600}
                height={900}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'low'}
                decoding="async"
                draggable={false}
                className="hero-editorial-photo"
              />
            </picture>
          </div>
        );
      })}

      {/* Soft cream readability wash & seamless bottom transition */}
      <div className="hero-editorial-readability z-[3]" />

      {/* Delicate champagne-gold curve accent tracing the bottom flowing silk */}
      <svg
        viewBox="0 0 1440 180"
        fill="none"
        preserveAspectRatio="none"
        className="hero-editorial-gold-ribbon z-[4]"
      >
        <defs>
          <linearGradient id="champagneRibbonGrad" x1="0" y1="0.5" x2="1" y2="0.1">
            <stop offset="0%" stopColor="#C6A66B" stopOpacity="0.15" />
            <stop offset="28%" stopColor="#C6A66B" stopOpacity="0.72" />
            <stop offset="68%" stopColor="#D8BE8A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C6A66B" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <path
          d="M120 156 C320 132 455 170 660 154 C960 132 1190 128 1440 28"
          stroke="url(#champagneRibbonGrad)"
          strokeWidth="1.8"
        />
        <path
          d="M0 146 C220 170 430 124 680 146 C940 168 1195 140 1440 86"
          stroke="#C6A66B"
          strokeOpacity="0.35"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
});

HeroEditorialBackdrop.displayName = 'HeroEditorialBackdrop';

/**
 * Lightweight static editorial background layer (no sticky full-viewport layer).
 */
export const HomeEditorialBackground = memo(() => {
  return (
    <div className="home-editorial-bg-layer" aria-hidden="true">
      <div className="home-editorial-lower-arch">
        <svg
          viewBox="0 0 500 900"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          className="w-full h-full"
        >
          <path
            d="M120 900 V360 C120 205 235 105 375 105 C455 105 495 140 500 185"
            stroke="#C6A66B"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
          <rect
            x="442"
            y="90"
            width="58"
            height="810"
            fill="#E9DDCA"
            fillOpacity="0.45"
          />
        </svg>
      </div>
    </div>
  );
});

HomeEditorialBackground.displayName = 'HomeEditorialBackground';
