import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Gem,
  Compass,
  Lock,
  HeartHandshake,
  ArrowRight,
  Target,
  Eye,
  Quote,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const EASE_LUXURY = [0.22, 1, 0.36, 1];

const WHY_CHOOSE_US = [
  {
    icon: Gem,
    title: 'Premium Quality Fragrances',
    description:
      'Every bottle in our collection reflects master perfumery, high-grade aromatic concentrations, and enduring sillage crafted for discerning tastes.',
  },
  {
    icon: ShieldCheck,
    title: 'Authentic Products',
    description:
      'We uphold strict authenticity standards, curating genuine formulations and verified flacons sourced directly from trusted global houses.',
  },
  {
    icon: Sparkles,
    title: 'Carefully Curated Collections',
    description:
      'From Parisian haute parfumerie to rich Arabian oud, each fragrance is thoughtfully selected and organized by mood, family, and note pyramid.',
  },
  {
    icon: Lock,
    title: 'Secure Shopping Experience',
    description:
      'Enjoy transparent pricing, intuitive side-by-side scent discovery, and a safe, seamless checkout designed with your privacy in mind.',
  },
  {
    icon: HeartHandshake,
    title: 'Customer Satisfaction',
    description:
      'Personalized tools like our Mood Finder and Fragrance Quiz—backed by attentive olfactory concierge care—ensure every choice feels effortless.',
  },
];

const STORY_HIGHLIGHTS = [
  { value: '25+', label: 'Iconic Fragrance Houses' },
  { value: '₹300+', label: 'Every Budget Curated' },
  { value: 'India & Global', label: 'Perfumery Heritage' },
];

export const About = () => {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.15 : 0.55, ease: EASE_LUXURY },
    },
  };

  const stagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08,
      },
    },
  };

  const cardReveal = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.15 : 0.45, ease: EASE_LUXURY },
    },
  };

  return (
    <div className="bg-ivory text-charcoal pb-20 sm:pb-24 space-y-16 sm:space-y-24">
      {/* =====================================================
          1. HERO SECTION — "THE ART OF FRAGRANCE"
      ===================================================== */}
      <section className="relative min-h-[62vh] sm:min-h-[70vh] flex items-center justify-center overflow-hidden bg-charcoal text-ivory border-b border-gold/20">
        {/* Background Perfume Photography */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <picture className="block w-full h-full">
            <source
              type="image/avif"
              srcSet="/images/hero/slide-3-sm.avif 960w, /images/hero/slide-3.avif 1600w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/images/hero/slide-3-sm.webp 960w, /images/hero/slide-3.webp 1600w"
              sizes="100vw"
            />
            <img
              src="/images/hero/slide-3.webp"
              alt=""
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-center opacity-40 scale-105 transform-gpu"
            />
          </picture>
          {/* Editorial Luxury Gradient Scrim */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,15,15,0.78) 0%, rgba(23,23,23,0.68) 50%, rgba(23,23,23,0.92) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(196,164,106,0.16) 0%, rgba(23,23,23,0) 62%)',
            }}
          />
        </div>

        {/* Hero Editorial Content */}
        <motion.div
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center space-y-6"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/15 border border-gold/35 text-gold-light text-[11px] font-semibold uppercase tracking-[0.24em]">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>About Fragrance Hub</span>
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-white leading-[1.1]"
          >
            The Art of{' '}
            <span className="italic font-normal text-gold-light">Fragrance</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-serif text-lg sm:text-2xl text-beige italic max-w-2xl mx-auto leading-relaxed"
          >
            Where timeless olfactory craftsmanship meets effortless modern discovery.
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="text-xs sm:text-sm md:text-base text-ivory/80 max-w-2xl mx-auto leading-relaxed font-light"
          >
            Fragrance Hub is a curated multi-brand fragrance sanctuary uniting iconic Parisian
            couture houses, revered niche ateliers, and timeless Arabian perfumeries—crafted to
            help you discover the scent that feels unmistakably yours.
          </motion.p>

          <motion.div variants={fadeUp} className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gold hover:bg-gold-light text-charcoal text-xs uppercase tracking-[0.2em] font-semibold shadow-luxury transition-colors duration-300"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 transform-gpu group-hover:translate-x-1 transition-transform duration-200" />
            </Link>
            <Link
              to="/brands"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-ivory/25 hover:border-gold text-ivory hover:text-gold-light text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300"
            >
              <span>View Iconic Houses</span>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* =====================================================
          2. OUR STORY
      ===================================================== */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={stagger}
      >
        <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-14 border border-luxury-border shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <motion.div variants={fadeUp} className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-[0.22em] text-gold">
              <Compass className="w-4 h-4" />
              <span>Our Story</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-charcoal leading-[1.18]">
              Timeless Fragrances, Elegance &amp; Individuality in One Sanctuary
            </h2>

            <div className="w-16 h-px bg-gold/60" aria-hidden="true" />

            <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed font-light">
              Fragrance Hub was born from a simple belief: choosing a signature scent should feel
              intimate, inspiring, and completely unhurried. Too often, traditional boutiques ask
              you to explore one house in isolation, separating classic European perfumery from
              the rich heritage of Middle Eastern oud and contemporary niche creations.
            </p>

            <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed font-light">
              We bring timeless fragrances together under one refined roof—pairing crystal-clear
              note pyramids, mood-based discovery, and side-by-side comparison so every individual
              can explore with confidence and find a fragrance that resonates with their personal
              style, presence, and story.
            </p>

            {/* Story Stats Strip */}
            <div className="pt-4 mt-2 border-t border-luxury-border grid grid-cols-3 gap-4 sm:gap-6">
              {STORY_HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <span className="font-serif text-xl sm:text-2xl font-bold text-charcoal block">
                    {item.value}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-charcoal/60">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Luxury Editorial Visual */}
          <motion.div
            variants={cardReveal}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-ivory-dark border border-gold/25 shadow-luxury">
              <picture className="block w-full h-full">
                <source
                  type="image/avif"
                  srcSet="/images/hero/slide-2-sm.avif 960w, /images/hero/slide-2.avif 1600w"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <source
                  type="image/webp"
                  srcSet="/images/hero/slide-2-sm.webp 960w, /images/hero/slide-2.webp 1600w"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <img
                  src="/images/hero/slide-2.webp"
                  alt="Sculpted glass luxury perfume flacon on marble surrounded by crimson roses"
                  width={1200}
                  height={1500}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center transform-gpu hover:scale-105 transition-transform duration-700 ease-out"
                />
              </picture>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-ivory/95 border border-gold/30 rounded-xl px-4 py-3 shadow-sm">
                <span className="text-[10px] uppercase tracking-[0.22em] text-gold-dark font-semibold block">
                  Curated Perfumery
                </span>
                <p className="font-serif text-sm font-semibold text-charcoal mt-0.5">
                  From Parisian Couture to Arabian Incense
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* =====================================================
          3. OUR MISSION & 4. OUR VISION
      ===================================================== */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={stagger}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Our Mission */}
          <motion.article
            variants={cardReveal}
            whileHover={shouldReduceMotion ? undefined : { y: -6 }}
            transition={{ duration: 0.25, ease: EASE_LUXURY }}
            className="group relative bg-white rounded-3xl p-8 sm:p-10 border border-luxury-border shadow-card overflow-hidden transform-gpu"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-gold/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300"
            />
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 border border-gold/25 text-gold-dark flex items-center justify-center">
                <Target className="w-5 h-5 stroke-[1.8]" />
              </div>
              <span className="font-serif text-3xl font-bold text-gold/25 select-none">01</span>
            </div>
            <span className="text-xs uppercase font-bold tracking-[0.22em] text-gold block mb-2">
              Our Mission
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mb-4">
              Authentic Craft &amp; Elevated Experience
            </h2>
            <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed font-light">
              Our mission is to deliver authentic, high-quality fragrances alongside an
              exceptional, transparent shopping experience. From detailed top, heart, and base
              note profiles to thoughtful personalization, we empower every guest to choose with
              clarity and delight.
            </p>
          </motion.article>

          {/* Our Vision */}
          <motion.article
            variants={cardReveal}
            whileHover={shouldReduceMotion ? undefined : { y: -6 }}
            transition={{ duration: 0.25, ease: EASE_LUXURY }}
            className="group relative bg-white rounded-3xl p-8 sm:p-10 border border-luxury-border shadow-card overflow-hidden transform-gpu"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-gold/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300"
            />
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gold/15 border border-gold/25 text-gold-dark flex items-center justify-center">
                <Eye className="w-5 h-5 stroke-[1.8]" />
              </div>
              <span className="font-serif text-3xl font-bold text-gold/25 select-none">02</span>
            </div>
            <span className="text-xs uppercase font-bold tracking-[0.22em] text-gold block mb-2">
              Our Vision
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mb-4">
              A Trusted Destination for Fragrance Lovers
            </h2>
            <p className="text-sm sm:text-base text-charcoal/75 leading-relaxed font-light">
              Our vision is to become the most trusted destination for fragrance lovers—a welcoming
              digital atelier where newcomers and seasoned collectors alike celebrate olfactory
              artistry, discover enduring signatures, and connect with the world&apos;s finest scent
              houses.
            </p>
          </motion.article>
        </div>
      </motion.section>

      {/* =====================================================
          5. WHY CHOOSE US (5 CORE PILLARS)
      ===================================================== */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.06 }}
        variants={stagger}
      >
        <motion.div
          variants={fadeUp}
          className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-3"
        >
          <span className="text-xs uppercase font-bold tracking-[0.22em] text-gold block">
            The Fragrance Hub Standard
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Why Choose Us
          </h2>
          <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed font-light">
            Five pillars that guide every bottle we curate and every recommendation we share.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {WHY_CHOOSE_US.map((pillar, index) => {
            const Icon = pillar.icon;
            // First 3 cards span 2 columns each (3 across); last 2 cards span 3 columns each (2 balanced wide cards)
            const colSpanClass = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';

            return (
              <motion.div
                key={pillar.title}
                variants={cardReveal}
                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                transition={{ duration: 0.25, ease: EASE_LUXURY }}
                className={`${colSpanClass} group relative bg-white p-7 sm:p-8 rounded-3xl border border-luxury-border shadow-card space-y-4 transform-gpu`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-3xl shadow-luxury opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="relative flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gold/15 border border-gold/25 text-gold-dark flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </div>
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-gold/70">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="relative font-serif text-xl font-bold text-charcoal">
                  {pillar.title}
                </h3>
                <p className="relative text-xs sm:text-sm text-charcoal/70 leading-relaxed font-light">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* =====================================================
          6. BRAND PHILOSOPHY
      ===================================================== */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={fadeUp}
      >
        <div className="relative rounded-3xl overflow-hidden bg-charcoal text-ivory border border-gold/25 shadow-luxury">
          {/* Subtle Ambient Backdrop Image */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <picture className="block w-full h-full">
              <source
                type="image/avif"
                srcSet="/images/hero/editorial-bg-3-sm.avif 960w, /images/hero/editorial-bg-3.avif 1600w"
                sizes="100vw"
              />
              <source
                type="image/webp"
                srcSet="/images/hero/editorial-bg-3-sm.webp 960w, /images/hero/editorial-bg-3.webp 1600w"
                sizes="100vw"
              />
              <img
                src="/images/hero/editorial-bg-3.webp"
                alt=""
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-15"
              />
            </picture>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(196,164,106,0.14) 0%, rgba(23,23,23,0.92) 72%)',
              }}
            />
          </div>

          <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-20 lg:py-24 max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gold/15 border border-gold/30 text-gold mx-auto">
              <Quote className="w-5 h-5" />
            </div>

            <span className="text-xs uppercase font-bold tracking-[0.26em] text-gold block">
              Brand Philosophy
            </span>

            <blockquote className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight italic">
              &ldquo;A fragrance is more than a scent. It&apos;s an identity.&rdquo;
            </blockquote>

            <div className="w-20 h-px bg-gold/50 mx-auto" aria-hidden="true" />

            <p className="text-xs sm:text-sm md:text-base text-ivory/75 max-w-2xl mx-auto leading-relaxed font-light">
              Before a single word is spoken, your fragrance introduces your mood, your memory,
              and your presence. Every accord—from luminous citrus to velvety amber and smoky
              oud—becomes an invisible signature woven into your finest moments.
            </p>
          </div>
        </div>
      </motion.section>

      {/* =====================================================
          7. CALL TO ACTION
      ===================================================== */}
      <motion.section
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 cv-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={fadeUp}
      >
        <div className="bg-beige/40 border border-gold/30 rounded-3xl p-8 sm:p-12 lg:p-14 text-center space-y-6 shadow-card">
          <span className="text-xs uppercase font-bold tracking-[0.24em] text-gold-dark block">
            Begin Your Olfactory Journey
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Ready to Find Your Signature Scent?
          </h2>

          <p className="text-xs sm:text-sm text-charcoal/70 max-w-xl mx-auto leading-relaxed font-light">
            Browse our curated catalog of designer icons, niche masterpieces, and Arabian
            treasures—or let our interactive Fragrance Quiz guide you to your ideal match.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/shop"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-charcoal hover:bg-gold text-ivory hover:text-charcoal rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-colors duration-300 shadow-md"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 transform-gpu group-hover:translate-x-1 transition-transform duration-200" />
            </Link>

            <Link
              to="/quiz"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-ivory-dark text-charcoal border border-luxury-border hover:border-gold rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition-colors duration-300"
            >
              <Sparkles className="w-4 h-4 text-gold" />
              <span>Take the Scent Quiz</span>
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
};
