import React, { useEffect, useRef, useState } from 'react';

const sharedCallbacks = new WeakMap();
let sharedObserver = null;

function getSharedObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') {
    return sharedObserver;
  }

  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        if (entry.isIntersecting) {
          const cb = sharedCallbacks.get(entry.target);
          if (cb) {
            cb();
            sharedCallbacks.delete(entry.target);
          }
          sharedObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.04, rootMargin: '40px 0px' }
  );

  return sharedObserver;
}

const DIRECTION_TRANSFORMS = {
  up: 'translate3d(0, 14px, 0)',
  down: 'translate3d(0, -14px, 0)',
  left: 'translate3d(14px, 0, 0)',
  right: 'translate3d(-14px, 0, 0)',
};

/**
 * Lightweight GPU-composited scroll reveal powered by a single shared IntersectionObserver.
 * Transitions only transform & opacity and releases will-change after completion.
 */
export function RevealSection({
  as = 'section',
  children,
  className = '',
  delay = 0,
  direction = 'up',
  ...rest
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return undefined;

    const observer = getSharedObserver();
    if (!observer) return undefined;

    sharedCallbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      sharedCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || settled) return undefined;
    const timer = window.setTimeout(() => setSettled(true), 460 + delay * 1000);
    return () => window.clearTimeout(timer);
  }, [visible, settled, delay]);

  const Component = as;
  const hiddenTransform = DIRECTION_TRANSFORMS[direction] || DIRECTION_TRANSFORMS.up;

  return (
    <Component
      ref={ref}
      style={
        visible
          ? delay > 0
            ? { transitionDelay: `${delay}s` }
            : undefined
          : { transform: hiddenTransform }
      }
      className={`reveal-section ${visible ? 'reveal-section--visible' : ''} ${
        settled ? 'reveal-section--settled' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}

export default function Reveal({ children, delay = 0, direction = 'up', className = '' }) {
  return (
    <RevealSection as="div" delay={delay} direction={direction} className={className}>
      {children}
    </RevealSection>
  );
}
