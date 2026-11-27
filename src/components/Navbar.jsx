import { env } from '../config/env.js';
import { scrollToSection } from '../utils/scroll.js';

export function Navbar({ searchQuery, onSearchChange, cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="/"
          className="brand"
          aria-label={`${env.appName} Home`}
          onClick={(event) => scrollToSection('top', event)}
        >
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>{env.appName}</span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="/" onClick={(event) => scrollToSection('top', event)}>
            Welcome
          </a>
          <a href="/" onClick={(event) => scrollToSection('products', event)}>
            All Products
          </a>
        </nav>

        <div className="nav-actions">
          <div className="search-box">
            <svg
              className="search-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              className="search-input"
              placeholder="Search products..."
              aria-label="Search products"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="cart-trigger"
            onClick={onOpenCart}
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <span>Bag</span>
            <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
