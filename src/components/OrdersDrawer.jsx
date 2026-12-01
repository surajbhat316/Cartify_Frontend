import { useEffect } from 'react';
import { formatCurrency } from '../utils/formatters.js';

function formatOrderDate(rawDate) {
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function OrdersDrawer({
  isOpen,
  isAuthenticated,
  orders,
  isLoading,
  orderError,
  onClearError,
  onRefresh,
  onOpenAuth,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your orders">
        <div className="drawer-header">
          <h2>Your Orders</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {isAuthenticated && (
              <button
                type="button"
                className="category-pill"
                style={{ padding: '0.32rem 0.75rem', fontSize: '0.78rem' }}
                disabled={isLoading}
                onClick={() => onRefresh()}
              >
                {isLoading ? 'Syncing...' : 'Refresh'}
              </button>
            )}
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close orders drawer"
            >
              ×
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {orderError && (
            <div className="cart-error-banner" role="alert">
              <span>{orderError}</span>
              <button
                type="button"
                className="remove-link"
                onClick={onClearError}
                aria-label="Dismiss order error"
              >
                Dismiss
              </button>
            </div>
          )}

          {!isAuthenticated ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Sign in to view orders</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                View your order history and track deliveries from your Cartify account.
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
          ) : isLoading && orders.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>Loading orders...</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Fetching your order history.</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ marginTop: 0 }}>No orders yet</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Add products to your bag and place your first order.
              </p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => {
                const formattedDate = formatOrderDate(order.createdAt);
                return (
                  <article key={order.id} className="order-card">
                    <div className="order-card-head">
                      <div>
                        <strong className="order-number">Order #{order.orderNumber}</strong>
                        {formattedDate && <div className="order-date">{formattedDate}</div>}
                      </div>
                      <span className="order-status-pill">{order.status}</span>
                    </div>

                    {order.shippingAddress && (
                      <div className="order-address">
                        Ship to: <strong>{order.shippingAddress}</strong>
                      </div>
                    )}

                    {order.items.length > 0 && (
                      <ul className="order-items-list">
                        {order.items.map((item) => (
                          <li key={`${order.id}-${item.id}`} className="order-item-row">
                            <span>
                              {item.name} × {item.quantity}
                            </span>
                            <span>{formatCurrency(item.lineTotal)}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="order-total-row">
                      <span>Total</span>
                      <strong>{formatCurrency(order.totalAmount)}</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
