import { useEffect, useState } from 'react';
import {
  getCategoryIconKey,
  getProductMonogram,
  getProductTheme,
} from '../utils/productVisuals.js';

function CategoryIcon({ iconKey, color }) {
  const common = {
    width: 28,
    height: 28,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (iconKey) {
    case 'audio':
      return (
        <svg {...common}>
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
          <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z" />
        </svg>
      );
    case 'tech':
      return (
        <svg {...common}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8" />
          <path d="M12 17v4" />
        </svg>
      );
    case 'footwear':
      return (
        <svg {...common}>
          <path d="M4 16v-3l3-4 4 3c2 1 5 1 8 2 1 .4 1.5 1.5 1 2.5-.3.6-.9 1-1.6 1H5a1 1 0 0 1-1-1Z" />
        </svg>
      );
    case 'fashion':
      return (
        <svg {...common}>
          <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
        </svg>
      );
    case 'carry':
      return (
        <svg {...common}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case 'home':
      return (
        <svg {...common}>
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case 'books':
      return (
        <svg {...common}>
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        </svg>
      );
    case 'sports':
      return (
        <svg {...common}>
          <path d="M6.5 6.5 17.5 17.5" />
          <path d="m21 21-1-1" />
          <path d="m3 3 1 1" />
          <path d="m18 22 4-4" />
          <path d="m2 6 4-4" />
          <path d="m3 10 7-7" />
          <path d="m14 21 7-7" />
        </svg>
      );
    case 'tag':
    default:
      return (
        <svg {...common}>
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <path d="M7 7h.01" />
        </svg>
      );
  }
}

/**
 * Renders the backend product photo when available, or a styled category-themed
 * banner with a vector icon and monogram watermark when no image is provided.
 * Optionally overlays the product name for aesthetic card headers.
 */
export function ProductMedia({
  imageUrl,
  alt,
  category = '',
  name = '',
  showTitleOverlay = false,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  if (imageUrl && !hasError) {
    return (
      <div className="product-photo-wrap">
        <img
          src={imageUrl}
          alt={alt}
          className="product-image"
          loading="lazy"
          onError={() => setHasError(true)}
        />
        {showTitleOverlay && name && (
          <div className="product-visual-caption">
            <h3 className="product-visual-title">{name}</h3>
          </div>
        )}
      </div>
    );
  }

  const theme = getProductTheme(category, name);
  const iconKey = getCategoryIconKey(category, name);
  const monogram = getProductMonogram(name);

  return (
    <div className="product-editorial-visual">
      <div
        className="product-editorial-bg"
        style={{ background: theme.gradient }}
        aria-hidden="true"
      >
        <span className="product-monogram">{monogram}</span>
        <div
          className={`product-icon-pill ${showTitleOverlay ? 'product-icon-pill-bg' : ''}`}
          style={{ borderColor: `${theme.accent}44` }}
        >
          <CategoryIcon iconKey={iconKey} color={theme.accent} />
        </div>
      </div>
      {showTitleOverlay && name && (
        <div className="product-visual-caption">
          <h3 className="product-visual-title">{name}</h3>
        </div>
      )}
    </div>
  );
}
