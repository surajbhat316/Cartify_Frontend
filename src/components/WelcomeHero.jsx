import { useEffect, useState } from 'react';
import { env } from '../config/env.js';
import { scrollToSection } from '../utils/scroll.js';

const ROTATING_LINES = [
  'Electronics & Audio',
  'Fashion & Footwear',
  'Home & Lifestyle',
  'Everyday Essentials',
  'Anything You Need',
];

export function WelcomeHero({ productCount, isLoading, userName }) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_LINES.length);
    }, 2400);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section id="top" className="welcome-hero" aria-label="Welcome to Cartify">
      <div className="welcome-orb welcome-orb-one" aria-hidden="true" />
      <div className="welcome-orb welcome-orb-two" aria-hidden="true" />
      <div className="welcome-grid-bg" aria-hidden="true" />

      <div className="container welcome-content">
        <span className="welcome-badge anim-reveal anim-delay-1">
          <span className="pulse-dot" aria-hidden="true" />
          Live Storefront • Powered by {env.appName}
        </span>

        <h1 className="welcome-title anim-reveal anim-delay-2">
          {userName ? (
            <>
              Welcome back, <span>{userName}</span>.
            </>
          ) : (
            <>
              Welcome to <span>{env.appName}</span>.
            </>
          )}
          <br />
          Discover{' '}
          <span key={phraseIndex} className="welcome-rotating-phrase">
            {ROTATING_LINES[phraseIndex]}
          </span>
        </h1>

        <p className="welcome-subtitle anim-reveal anim-delay-3">
          One destination for everything worth owning — curated directly from our live catalog and
          ready to ship straight to you.
        </p>

        <div className="welcome-actions anim-reveal anim-delay-4">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => scrollToSection('products')}
          >
            Browse All Products
            <span className="scroll-arrow" aria-hidden="true">
              ↓
            </span>
          </button>
          <span className="welcome-count-pill">
            {isLoading
              ? 'Syncing live catalog...'
              : `${productCount} ${productCount === 1 ? 'Product' : 'Products'} Available`}
          </span>
        </div>
      </div>
    </section>
  );
}
