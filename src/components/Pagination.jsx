const BASE_PAGE_SIZES = [1, 3, 6, 9, 12];

function getPageSizeOptions(currentSize) {
  const options = new Set(BASE_PAGE_SIZES);
  if (Number.isFinite(currentSize) && currentSize > 0) {
    options.add(currentSize);
  }
  return Array.from(options).sort((a, b) => a - b);
}

function getVisiblePages(currentPage, totalPages) {
  const safeTotal = Math.max(1, totalPages);
  if (safeTotal <= 7) {
    return Array.from({ length: safeTotal }, (_, index) => index);
  }

  const pages = new Set([0, safeTotal - 1, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = Array.from(pages)
    .filter((idx) => idx >= 0 && idx < safeTotal)
    .sort((a, b) => a - b);

  const result = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push('ellipsis');
    }
    result.push(sorted[i]);
  }
  return result;
}

export function Pagination({
  page,
  pageSize,
  totalPages,
  totalElements,
  isLastPage,
  isLoading,
  onPageChange,
  onPageSizeChange,
}) {
  if (totalElements === 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const isFirstPage = page <= 0;
  const isAtEnd = isLastPage || page >= safeTotalPages - 1;
  const visiblePages = getVisiblePages(page, safeTotalPages);
  const sizeOptions = getPageSizeOptions(pageSize);

  return (
    <nav className="pagination-bar" aria-label="Product catalog pagination">
      <div className="pagination-meta">
        <span className="pagination-summary">
          Page {page + 1} of {safeTotalPages} ({totalElements}{' '}
          {totalElements === 1 ? 'product' : 'products'})
        </span>

        <label className="page-size-control">
          <span>Per page</span>
          <select
            className="page-size-select"
            value={pageSize}
            disabled={isLoading}
            aria-label="Products per page"
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
          >
            {sizeOptions.map((sizeOption) => (
              <option key={sizeOption} value={sizeOption}>
                {sizeOption}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={isFirstPage || isLoading}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          ← Previous
        </button>

        <div className="page-numbers">
          {visiblePages.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                className={`page-btn page-num ${entry === page ? 'active' : ''}`}
                disabled={isLoading}
                aria-current={entry === page ? 'page' : undefined}
                aria-label={`Page ${entry + 1}`}
                onClick={() => onPageChange(entry)}
              >
                {entry + 1}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          className="page-btn"
          disabled={isAtEnd || isLoading}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next →
        </button>
      </div>
    </nav>
  );
}
