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
  isPlacingOrder,
  cartError,
  onClearError,
  onOpenAuth,
  onOpenOrders,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}) {
  const [shippingAddress, setShippingAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setPlacedOrder(null);
      setAddressError('');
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

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    setAddressError('');

    const trimmedAddress = shippingAddress.trim();
    if (trimmedAddress.length < 5) {
      setAddressError('Please enter a valid shipping address.');
      return;
    }

    const result = await onPlaceOrder(trimmedAddress);
    if (result?.ok) {
      setPlacedOrder(result.order);
      setShippingAddress('');
    } else if (result?.error) {
      setAddressError(result.error);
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
          ) : placedOrder ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Order #{placedOrder.orderNumber} Placed!</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Status: <strong>{placedOrder.status}</strong> • Total:{' '}
                <strong>{formatCurrency(placedOrder.totalAmount)}</strong>
              </p>
              {placedOrder.shippingAddress && (
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  Shipping to: {placedOrder.shippingAddress}
                </p>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
              >
                View My Orders
              </button>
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
                      disabled={isMutating || isPlacingOrder}
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, -1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={isMutating || isPlacingOrder}
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQuantity(item.productId, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="remove-link"
                      disabled={isMutating || isPlacingOrder}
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

            <form className="checkout-form" onSubmit={handleCheckoutSubmit} noValidate>
              <label className="auth-field" style={{ marginBottom: '0.75rem' }}>
                <span>Shipping Address</span>
                <input
                  type="text"
                  placeholder="221B Baker Street"
                  value={shippingAddress}
                  disabled={isMutating || isPlacingOrder}
                  onChange={(event) => {
                    setShippingAddress(event.target.value);
                    setAddressError('');
                  }}
                />
              </label>

              {addressError && (
                <p className="auth-error" role="alert" style={{ marginBottom: '0.75rem' }}>
                  {addressError}
                </p>
              )}

              <div className="drawer-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={isMutating || isPlacingOrder}
                >
                  {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                </button>
                <button
                  type="button"
                  className="details-btn"
                  disabled={isMutating || isPlacingOrder}
                  onClick={onClearCart}
                >
                  Clear Bag
                </button>
              </div>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
