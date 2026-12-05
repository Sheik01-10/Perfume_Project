import React, { useState, memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ArrowUp,
  ChevronRight,
} from 'lucide-react';
import { useCartActions } from '../context/CartContext';
import { useLenis } from '../context/LenisContext';
import { CONTACT_INFO, SOCIAL_LINKS } from '../data/siteConfig';

const CURRENT_YEAR = new Date().getFullYear();

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'AI Studio', to: '/ai-studio' },
  { label: 'My Dashboard', to: '/dashboard' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const SUPPORT_LINKS = [
  { label: 'Contact Us', to: '/contact' },
  { label: 'FAQs', to: '/contact#faq' },
  { label: 'Shipping Information', to: '/shipping' },
  { label: 'Returns & Refunds', to: '/returns' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
];

/**
 * Uniform vector icons matching lucide-react's 1.75 stroke aesthetic
 * for social networks not included in lucide-react v1.x.
 */
const SocialIcon = ({ id }) => {
  switch (id) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M8.5 14.5c-.6-1.1-.4-3.1.9-4.5 1.4-1.5 3.9-1.7 5.5-.4 1.5 1.2 1.7 3.5.7 5.1-.9 1.4-2.6 1.7-3.6.7-.4-.4-.5-.9-.3-1.5l.8-2.9" />
          <path d="m9.5 19.5 1.7-6.5" />
        </svg>
      );
    default:
      return <Mail className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />;
  }
};

export const Footer = memo(() => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useCartActions();
  const lenisRef = useLenis();

  const handleSubscribe = useCallback(
    (e) => {
      e.preventDefault();
      if (email.trim()) {
        setSubscribed(true);
        showToast('Thank you for subscribing to Fragrance Hub newsletter!');
        setEmail('');
      }
    },
    [email, showToast]
  );

  const handleOpenAccount = useCallback(() => {
    window.dispatchEvent(new CustomEvent('fragrance-hub:open-account'));
  }, []);

  const handleScrollToTop = useCallback(() => {
    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [lenisRef]);

  return (
    <footer className="bg-charcoal text-ivory border-t border-gold/20 cv-auto">
      {/* Subtle Top Private Olfactory Club Newsletter Band */}
      <div className="border-b border-charcoal-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold block">
              The Private Olfactory Club
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white">
              Curated Releases &amp; Scent Notes, Delivered to Your Inbox
            </h3>
            <p className="text-xs text-ivory/65 leading-relaxed">
              Receive private launch invitations, layering guides, and bespoke seasonal edits.
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[380px]">
            {subscribed ? (
              <div className="px-4 py-3 bg-gold/15 text-gold-light border border-gold/35 rounded-full text-xs font-medium text-center">
                ✓ You are subscribed to Fragrance Hub updates. Welcome!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-ivory/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    aria-label="Email address for newsletter"
                    className="w-full pl-10 pr-4 py-2.5 bg-charcoal-light/90 border border-ivory/10 rounded-full text-xs text-ivory placeholder:text-ivory/40 focus:outline-none focus:border-gold transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gold hover:bg-gold-light text-charcoal font-semibold text-xs uppercase tracking-wider rounded-full transition-colors duration-200 flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main 4-Column Luxury Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1 — Brand */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group"
              aria-label="Fragrance Hub — Home"
            >
              <picture className="shrink-0">
                <source srcSet="/images/logo.webp" type="image/webp" />
                <img
                  src="/images/logo.png"
                  alt="Fragrance Hub logo"
                  width={448}
                  height={512}
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-auto object-contain select-none transition-opacity duration-300 group-hover:opacity-90"
                />
              </picture>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white group-hover:text-gold transition-colors block leading-none">
                  Fragrance Hub
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-gold font-semibold block mt-1.5">
                  Discover Your Signature Scent.
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-[13px] text-ivory/70 leading-relaxed max-w-sm font-light">
              A curated multi-brand fragrance destination uniting iconic couture houses,
              independent perfumers, and timeless Arabian ateliers in one refined experience.
            </p>

            {/* Social Media Icons */}
            <div className="pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/90 block mb-3">
                Connect With Us
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target={social.external ? '_blank' : undefined}
                    rel={social.external ? 'noopener noreferrer' : undefined}
                    aria-label={social.ariaLabel}
                    title={social.name}
                    className="w-9 h-9 rounded-full border border-ivory/15 bg-charcoal-light/60 text-ivory/80 hover:text-gold hover:border-gold hover:bg-gold/10 flex items-center justify-center transform-gpu hover:-translate-y-0.5 transition-[transform,color,border-color,background-color] duration-300"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-base font-semibold text-white tracking-wide pb-3 mb-4 border-b border-gold/20">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-ivory/70">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 hover:text-gold transition-colors duration-200"
                  >
                    <ChevronRight className="w-3 h-3 text-gold/60 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-[transform,opacity] duration-200 transform-gpu" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={handleOpenAccount}
                  className="group inline-flex items-center gap-1.5 hover:text-gold transition-colors duration-200 text-left"
                >
                  <ChevronRight className="w-3 h-3 text-gold/60 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                  <span>My Account</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3 — Customer Support */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-base font-semibold text-white tracking-wide pb-3 mb-4 border-b border-gold/20">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-ivory/70">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 hover:text-gold transition-colors duration-200"
                  >
                    <ChevronRight className="w-3 h-3 text-gold/60 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-[transform,opacity] duration-200 transform-gpu" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Get In Touch */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-base font-semibold text-white tracking-wide pb-3 mb-4 border-b border-gold/20">
              Get In Touch
            </h4>
            <ul className="space-y-3.5 text-xs sm:text-[13px] text-ivory/70">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-ivory/45 block">
                    Email
                  </span>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="hover:text-gold transition-colors break-all"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-ivory/45 block">
                    Phone
                  </span>
                  <a
                    href={CONTACT_INFO.phoneHref}
                    className="hover:text-gold transition-colors"
                  >
                    {CONTACT_INFO.phoneDisplay}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-ivory/45 block">
                    Location
                  </span>
                  <span className="leading-relaxed block">{CONTACT_INFO.location}</span>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-ivory/45 block">
                    Working Hours
                  </span>
                  <span>{CONTACT_INFO.hours}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Divider, Legal Notice, Copyright & Back-to-Top */}
        <div className="mt-12 pt-8 pb-16 md:pb-2 border-t border-charcoal-light space-y-5">
          <p className="text-[11px] text-ivory/45 leading-relaxed">
            <strong className="text-ivory/65 font-medium">Trademark &amp; Brand Notice:</strong>{' '}
            All fragrance house names, bottle titles, and trademarks belong to their respective
            owners. Fragrance Hub is an independent multi-brand fragrance discovery marketplace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-charcoal-light/70">
            <p className="text-[11px] text-ivory/55 text-center sm:text-left">
              &copy; {CURRENT_YEAR} Fragrance Hub. All rights reserved. Discover Your Signature Scent.
            </p>

            <button
              type="button"
              onClick={handleScrollToTop}
              aria-label="Back to top"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/30 bg-charcoal-light/70 hover:bg-gold hover:text-charcoal text-xs text-ivory/85 font-medium tracking-wider uppercase transition-[transform,color,background-color] duration-300 transform-gpu hover:-translate-y-0.5"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 text-gold group-hover:text-charcoal transform-gpu group-hover:-translate-y-0.5 transition-[transform,color] duration-200" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
