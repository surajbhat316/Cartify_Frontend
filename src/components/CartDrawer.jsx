import { useEffect, useState } from 'react';
import { formatCurrency } from '../utils/formatters.js';

export function CartDrawer({
  isOpen,
  isAuthenticated,
  items,
  subtotal,
  remainingForFreeShipping,
  freeShippingProgress,
  isLoading,
  isMutating,
  cartError,
  onClearError,
  onOpenAuth,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCheckedOut(false);
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleCheckout() {
    const result = await onClearCart();
    if (result?.ok) {
      setCheckedOut(true);
    }
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="drawer-header">
          <h2>Your Bag</h2>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            ×
          </button>
        </div>

        {isAuthenticated && (
          <div className="shipping-progress">
            {remainingForFreeShipping === 0 && items.length > 0 ? (
              <strong>Unlocked: Free Express Shipping!</strong>
            ) : (
              <span>
                Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for free express
                shipping
              </span>
            )}
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${freeShippingProgress}%` }} />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {cartError && (
            <div className="cart-error-banner" role="alert">
              <span>{cartError}</span>
              <button
                type="button"
                className="remove-link"
                onClick={onClearError}
                aria-label="Dismiss bag error"
              >
                Dismiss
              </button>
            </div>
          )}

          {!isAuthenticated ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Sign in to use your bag</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Your shopping bag syncs directly with your Cartify account.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onOpenAuth('login');
                }}
              >
                Sign In / Register
              </button>
            </div>
          ) : checkedOut ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Order Reserved!</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Your Cartify bag has been cleared on the server. Add more items anytime.
              </p>
            </div>
          ) : isLoading && items.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Loading your bag...</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Syncing items from your account.</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Your bag is empty</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Add products from the catalog to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="cart-item">
                <div>
                  <p className="cart-item-title">{item.name}</p>
                  <div className="cart-item-meta">
                    {item.category} • {formatCurrency(item.price)}
                  </div>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={isMutating}
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, -1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={isMutating}
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="remove-link"
                      disabled={isMutating}
                      onClick={() => onRemoveItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong>{formatCurrency(item.lineTotal)}</strong>
              </div>
            ))
          )}
        </div>

        {isAuthenticated && items.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="drawer-actions">
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={isMutating}
                onClick={handleCheckout}
              >
                {isMutating ? 'Updating...' : 'Proceed to Checkout'}
              </button>
              <button
                type="button"
                className="details-btn"
                disabled={isMutating}
                onClick={onClearCart}
              >
                Clear Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
