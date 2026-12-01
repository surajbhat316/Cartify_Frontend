import { useEffect } from 'react';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters.js';
import { ProductMedia } from './ProductMedia.jsx';

export function ProductModal({ product, onClose, onAddToCart }) {
  useEffect(() => {
    if (!product) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const discountPercent = calculateDiscountPercent(product.originalPrice, product.price);

  return (
    <div
      className="overlay overlay-center"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label={product.name}>
        <button
          type="button"
          className="icon-close modal-close-btn"
          onClick={onClose}
          aria-label="Close quick view"
        >
          ×
        </button>

        <div className="modal-body">
          <div className="modal-visual">
            <ProductMedia
              imageUrl={product.imageUrl}
              alt={product.name}
              category={product.category}
              name={product.name}
              showTitleOverlay
            />
          </div>

          <div className="modal-details">
            <div className="product-topline">
              <span>{product.category}</span>
              {product.brand && <span>{product.brand}</span>}
            </div>

            <div className="price-group" style={{ marginBottom: '0.75rem' }}>
              <span className="price-current">{formatCurrency(product.price)}</span>
              {discountPercent > 0 && (
                <span className="price-original">{formatCurrency(product.originalPrice)}</span>
              )}
            </div>

            <p style={{ margin: '0 0 1.25rem', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              {product.description}
            </p>

            {product.stockQuantity !== null && (
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', fontWeight: 600 }}>
                Availability:{' '}
                {product.inStock ? `${product.stockQuantity} units available` : 'Out of stock'}
              </p>
            )}

            <button
              type="button"
              disabled={!product.inStock}
              className="btn btn-primary modal-cta-btn"
              onClick={async () => {
                await onAddToCart(product);
                onClose();
              }}
            >
              {product.inStock
                ? `Add to Bag — ${formatCurrency(product.price)}`
                : 'Currently Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
