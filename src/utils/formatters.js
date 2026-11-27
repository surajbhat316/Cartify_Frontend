/**
 * Formats a numeric amount as USD currency.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (!Number.isFinite(amount)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Calculates the rounded integer discount percentage from original and current price.
 * Returns 0 when there is no valid discount.
 * @param {number} originalPrice
 * @param {number} currentPrice
 * @returns {number}
 */
export function calculateDiscountPercent(originalPrice, currentPrice) {
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(currentPrice) ||
    originalPrice <= 0 ||
    currentPrice >= originalPrice ||
    currentPrice < 0
  ) {
    return 0;
  }
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}
