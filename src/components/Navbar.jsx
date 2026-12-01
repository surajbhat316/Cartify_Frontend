import { env } from '../config/env.js';
import { scrollToSection } from '../utils/scroll.js';

export function Navbar({
  user,
  isAuthenticated,
  isAuthSubmitting,
  onOpenAuth,
  onLogout,
  orderCount,
  onOpenOrders,
  cartCount,
  onOpenCart,
}) {
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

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
          {isAuthenticated && user ? (
            <div className="user-session-group">
              <div className="user-chip" title={user.email || user.name}>
                <span className="user-avatar" aria-hidden="true">
                  {userInitial}
                </span>
                <span className="user-name">{user.name}</span>
              </div>
              <button
                type="button"
                className="auth-nav-btn"
                onClick={onOpenOrders}
                aria-label={`View orders (${orderCount})`}
              >
                Orders{orderCount > 0 ? ` (${orderCount})` : ''}
              </button>
              <button
                type="button"
                className="auth-nav-btn"
                onClick={onLogout}
                disabled={isAuthSubmitting}
              >
                {isAuthSubmitting ? 'Logging out...' : 'Log out'}
              </button>
            </div>
          ) : (
            <div className="auth-nav-group">
              <button
                type="button"
                className="auth-nav-btn"
                onClick={() => onOpenAuth('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="auth-nav-btn auth-nav-register"
                onClick={() => onOpenAuth('register')}
              >
                Register
              </button>
            </div>
          )}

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
