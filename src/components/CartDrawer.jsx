import { useEffect, useState } from 'react';
import { formatCurrency } from '../utils/formatters.js';

export function CartDrawer({
  isOpen,
  items,
  subtotal,
  remainingForFreeShipping,
  freeShippingProgress,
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

  function handleCheckout() {
    onClearCart();
    setCheckedOut(true);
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

        <div className="drawer-body">
          {checkedOut ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Order Reserved!</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Your Cartify bag has been cleared. Connect your Spring Boot checkout endpoint when
                ready to submit live orders.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Your bag is empty</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Add products from the catalog below to get started.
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
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, -1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="remove-link"
                      onClick={() => onRemoveItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
