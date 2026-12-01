import { useEffect, useState } from 'react';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters.js';
import { ProductMedia } from './ProductMedia.jsx';

export function ProductCard({ product, onAddToCart, onQuickView }) {
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const discountPercent = calculateDiscountPercent(product.originalPrice, product.price);
  const hasImage = Boolean(product.imageUrl);
  const isLowStock =
    product.inStock && product.stockQuantity !== null && product.stockQuantity <= 5;

  async function handleAdd() {
    if (!product.inStock) return;
    const result = await onAddToCart(product);
    if (result?.ok) {
      setJustAdded(true);
    }
  }

  return (
    <article className="product-card">
      <div className={`product-media ${hasImage ? 'product-media-photo' : 'product-media-compact'}`}>
        <div className="product-badges">
          <span className="badge-tag">{product.category}</span>
          {discountPercent > 0 ? (
            <span className="badge-discount">-{discountPercent}%</span>
          ) : !product.inStock ? (
            <span className="badge-out">Out of Stock</span>
          ) : isLowStock ? (
            <span className="badge-discount">Only {product.stockQuantity} left</span>
          ) : null}
        </div>

        <ProductMedia
          imageUrl={product.imageUrl}
          alt={product.name}
          category={product.category}
          name={product.name}
          showTitleOverlay
        />
      </div>

      <div className="product-body">
        <div className="product-topline">
          <span className="product-brand">{product.brand || 'Cartify Curated'}</span>
          {product.stockQuantity !== null && (
            <span className={product.inStock ? 'stock-ok' : 'stock-empty'}>
              {product.inStock ? 'In Stock' : 'Sold Out'}
            </span>
          )}
        </div>

        <p className="product-tagline product-desc-clamp">{product.description}</p>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">{formatCurrency(product.price)}</span>
            {discountPercent > 0 && (
              <span className="price-original">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>

          <div className="product-actions">
            <button
              type="button"
              className="details-btn"
              onClick={() => onQuickView(product)}
              aria-label={`View details for ${product.name}`}
            >
              Details
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              className={`add-btn ${justAdded ? 'added' : ''}`}
              onClick={handleAdd}
            >
              {!product.inStock ? 'Unavailable' : justAdded ? 'Added ✓' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
