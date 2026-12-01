import { SORT_OPTIONS } from '../hooks/useProductFilter.js';
import { getProductsEndpointUrl } from '../services/productApi.js';
import { Pagination } from './Pagination.jsx';
import { ProductCard } from './ProductCard.jsx';
import { SearchInput } from './SearchInput.jsx';

export function ProductGrid({
  products,
  pageCount,
  totalCount,
  page,
  pageSize,
  totalPages,
  isLastPage,
  searchQuery,
  activeSearch,
  isLoading,
  error,
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onRetry,
  onAddToCart,
  onQuickView,
}) {
  const endpointUrl = getProductsEndpointUrl({
    page,
    size: pageSize,
    search: activeSearch,
  });
  const isInitialLoading = isLoading && pageCount === 0 && !activeSearch;
  const isRefreshingPage = isLoading && pageCount > 0;

  return (
    <section id="products" className="showcase">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-kicker">Live Catalog</p>
            <h2 className="section-title">
              {activeSearch ? `Results for "${activeSearch}"` : 'All Products'}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {isLoading
                ? 'Searching catalog...'
                : totalPages > 1
                  ? `Showing ${products.length} on page ${page + 1} (${totalCount} total)`
                  : `Showing ${products.length} of ${totalCount} ${totalCount === 1 ? 'product' : 'products'}`}
            </span>
            <button
              type="button"
              className="category-pill"
              onClick={onRetry}
              disabled={isLoading}
              aria-label="Refresh products from backend"
            >
              {isLoading ? 'Syncing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {!isInitialLoading && !error && (pageCount > 0 || activeSearch || searchQuery) && (
          <>
            <div className="products-search-row">
              <SearchInput
                className="toolbar-search"
                value={searchQuery}
                onChange={onSearchChange}
                onSubmit={onSearchSubmit}
                onClear={onClearSearch}
                placeholder="Search products by name or description..."
                ariaLabel="Search products by name or description"
              />
            </div>

            <div className="filter-toolbar">
              <div className="category-pills" role="tablist" aria-label="Product categories">
                {categories.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`category-pill ${isActive ? 'active' : ''}`}
                      onClick={() => onSelectCategory(category)}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <label>
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>
                  Sort products
                </span>
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(event) => onSortChange(event.target.value)}
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </>
        )}

        {isInitialLoading || (isLoading && pageCount === 0) ? (
          <div className="product-grid" aria-label="Loading products">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="skeleton-card" aria-hidden="true">
                <div className="skeleton-media" />
                <div className="skeleton-body">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line medium" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="empty-state" role="alert">
            <h3 style={{ marginTop: 0 }}>Could not load products from backend</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '36rem', margin: '0 auto 1.25rem' }}>
              Failed to fetch from <code>{endpointUrl}</code> ({error}). Make sure your Spring Boot
              server is running and CORS allows this frontend origin.
            </p>
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Retry Connection
            </button>
          </div>
        ) : pageCount === 0 && activeSearch ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0 }}>No products found for "{activeSearch}"</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Try a different keyword or clear the search to view all products.
            </p>
            <button type="button" className="btn btn-dark" onClick={onClearSearch}>
              Clear Search
            </button>
          </div>
        ) : pageCount === 0 ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0 }}>No products yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Your backend at <code>{endpointUrl}</code> returned an empty list. Create a product
              via your Spring Boot API and click Refresh.
            </p>
            <button type="button" className="btn btn-dark" onClick={onRetry}>
              Refresh Catalog
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0 }}>No matching products in this category</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Try switching back to all categories.
            </p>
            <button type="button" className="btn btn-dark" onClick={onResetFilters}>
              Show All Categories
            </button>
          </div>
        ) : (
          <>
            <div
              className={`product-grid ${isRefreshingPage ? 'product-grid-updating' : ''}`}
              aria-busy={isRefreshingPage}
            >
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                  onQuickView={onQuickView}
                />
              ))}
            </div>

            <Pagination
              page={page}
              pageSize={pageSize}
              totalPages={totalPages}
              totalElements={totalCount}
              isLastPage={isLastPage}
              isLoading={isLoading}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          </>
        )}
      </div>
    </section>
  );
}
