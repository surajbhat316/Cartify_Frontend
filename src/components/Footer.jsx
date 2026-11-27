import { env } from '../config/env.js';
import { scrollToSection } from '../utils/scroll.js';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>{env.appName}</strong> — Everything you
          want, in one place.
        </div>

        <div className="footer-links">
          <a href="/" onClick={(event) => scrollToSection('top', event)}>
            Welcome
          </a>
          <a href="/" onClick={(event) => scrollToSection('products', event)}>
            Products
          </a>
          <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a>
        </div>

        <div>
          © {new Date().getFullYear()} {env.appName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
