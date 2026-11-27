import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractProductList, normalizeProduct } from './productApi.js';

describe('extractProductList', () => {
  it('accepts a direct JSON array', () => {
    const result = extractProductList([{ id: 1, name: 'Phone' }]);
    assert.equal(result.length, 1);
  });

  it('accepts a Spring Data Page response', () => {
    const result = extractProductList({ content: [{ id: 2, name: 'Shoes' }], totalElements: 1 });
    assert.equal(result[0].name, 'Shoes');
  });

  it('throws on invalid payload shape', () => {
    assert.throws(() => extractProductList({ message: 'oops' }), /Unexpected response format/);
  });
});

describe('normalizeProduct', () => {
  it('maps Spring Boot DTO fields into normalized product model', () => {
    const product = normalizeProduct({
      productId: 42,
      productName: 'Wireless Mouse',
      description: 'Ergonomic silent click mouse',
      categoryName: 'Electronics',
      brand: 'Cartify Gear',
      price: 29.99,
      stockQuantity: 12,
      imageUrl: 'https://example.com/mouse.jpg',
    });

    assert.equal(product.id, '42');
    assert.equal(product.name, 'Wireless Mouse');
    assert.equal(product.category, 'Electronics');
    assert.equal(product.brand, 'Cartify Gear');
    assert.equal(product.price, 29.99);
    assert.equal(product.inStock, true);
    assert.equal(product.imageUrl, 'https://example.com/mouse.jpg');
  });

  it('marks zero-stock products as out of stock', () => {
    const product = normalizeProduct({ id: 7, name: 'Sold Out Item', price: 15, stockQuantity: 0 });
    assert.equal(product.inStock, false);
  });
});
