import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractPaginatedProducts,
  getProductsEndpointUrl,
  normalizeProduct,
} from './productApi.js';

describe('getProductsEndpointUrl', () => {
  it('appends page, size, and trimmed search query when provided', () => {
    const url = getProductsEndpointUrl({ page: 0, size: 6, search: '  iphone  ' });
    assert.ok(url.endsWith('/api/products?page=0&size=6&search=iphone'));
  });

  it('omits search parameter when search is blank', () => {
    const url = getProductsEndpointUrl({ page: 1, size: 3, search: '   ' });
    assert.ok(url.endsWith('/api/products?page=1&size=3'));
  });
});

describe('extractPaginatedProducts', () => {
  it('parses the wrapped Spring Boot paginated data.items response', () => {
    const result = extractPaginatedProducts({
      success: true,
      timestamp: '2026-11-27T23:24:17.3556158',
      data: {
        items: [
          {
            productId: 1,
            name: 'iPhone',
            description: 'Mobile Phone',
            price: 50000,
          },
        ],
        page: 0,
        size: 1,
        totalElements: 2,
        totalPages: 2,
        last: false,
      },
    });

    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].id, '1');
    assert.equal(result.items[0].name, 'iPhone');
    assert.equal(result.page, 0);
    assert.equal(result.size, 1);
    assert.equal(result.totalElements, 2);
    assert.equal(result.totalPages, 2);
    assert.equal(result.last, false);
  });

  it('accepts a direct JSON array', () => {
    const result = extractPaginatedProducts([{ id: 1, name: 'Phone' }]);
    assert.equal(result.items.length, 1);
    assert.equal(result.totalElements, 1);
    assert.equal(result.totalPages, 1);
    assert.equal(result.last, true);
  });

  it('accepts a Spring Data Page response', () => {
    const result = extractPaginatedProducts({
      content: [{ id: 2, name: 'Shoes' }],
      number: 1,
      size: 1,
      totalElements: 2,
      totalPages: 2,
      last: true,
    });
    assert.equal(result.items[0].name, 'Shoes');
    assert.equal(result.page, 1);
    assert.equal(result.last, true);
  });

  it('throws when success is false or payload shape is invalid', () => {
    assert.throws(
      () => extractPaginatedProducts({ success: false, message: 'Catalog unavailable' }),
      /Catalog unavailable/
    );
    assert.throws(() => extractPaginatedProducts({ message: 'oops' }), /Unexpected response format/);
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
