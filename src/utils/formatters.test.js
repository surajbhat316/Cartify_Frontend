import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDiscountPercent, formatCurrency } from './formatters.js';

describe('formatCurrency', () => {
  it('formats whole numbers without trailing decimals', () => {
    assert.equal(formatCurrency(149), '$149');
  });

  it('formats fractional amounts with two decimals', () => {
    assert.equal(formatCurrency(79.5), '$79.50');
  });

  it('guards against invalid numbers', () => {
    assert.equal(formatCurrency(Number.NaN), '$0.00');
  });
});

describe('calculateDiscountPercent', () => {
  it('computes rounded discount percentage', () => {
    assert.equal(calculateDiscountPercent(200, 150), 25);
  });

  it('returns 0 when current price is not lower than original', () => {
    assert.equal(calculateDiscountPercent(100, 100), 0);
    assert.equal(calculateDiscountPercent(100, 120), 0);
  });

  it('returns 0 for invalid inputs', () => {
    assert.equal(calculateDiscountPercent(0, 50), 0);
    assert.equal(calculateDiscountPercent(100, -10), 0);
  });
});
