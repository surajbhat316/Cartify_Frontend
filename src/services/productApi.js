import { env } from '../config/env.js';

/**
 * Extracts an array of product objects from common Spring Boot response shapes:
 * - Direct JSON array: [...]
 * - Spring Data Page<T>: { content: [...] }
 * - Wrapped payload: { data: [...] } or { products: [...] }
 * @param {unknown} payload
 * @returns {Array<Record<string, unknown>>}
 */
export function extractProductList(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.content)) return payload.content;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.products)) return payload.products;
  }
  throw new Error('Unexpected response format from products API.');
}

/**
 * Normalizes a product object from the Spring Boot backend into a consistent UI model.
 * @param {Record<string, unknown>} raw
 * @param {number} index
 */
export function normalizeProduct(raw, index = 0) {
  const id = raw.id ?? raw.productId ?? `product-${index}`;
  const name = String(raw.name ?? raw.title ?? raw.productName ?? 'Untitled Product').trim();
  const description = String(
    raw.description ?? raw.details ?? raw.summary ?? 'Crafted for everyday quality.'
  ).trim();
  const category = String(raw.category ?? raw.categoryName ?? 'General').trim() || 'General';
  const brand = raw.brand ? String(raw.brand).trim() : '';
  const price = Number(raw.price ?? raw.salePrice ?? 0);
  const originalPrice = Number(raw.originalPrice ?? raw.mrp ?? 0);
  const stockQuantity =
    raw.stockQuantity ?? raw.stock ?? raw.quantity ?? (raw.available === false ? 0 : null);
  const numericStock = stockQuantity === null ? null : Number(stockQuantity);
  const inStock =
    raw.available === false
      ? false
      : numericStock === null || !Number.isFinite(numericStock)
        ? true
        : numericStock > 0;

  const imageUrl = String(
    raw.imageUrl ?? raw.image ?? raw.thumbnailUrl ?? raw.imgUrl ?? ''
  ).trim();

  return {
    id: String(id),
    name,
    description,
    category,
    brand,
    price: Number.isFinite(price) && price >= 0 ? price : 0,
    originalPrice: Number.isFinite(originalPrice) && originalPrice > price ? originalPrice : 0,
    stockQuantity: Number.isFinite(numericStock) ? numericStock : null,
    inStock,
    imageUrl,
  };
}

/**
 * Builds the full products endpoint URL from environment configuration.
 * @returns {string}
 */
export function getProductsEndpointUrl() {
  return `${env.apiBaseUrl}${env.productsEndpoint}`;
}

/**
 * Fetches all products from the Spring Boot backend API.
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<Array>}
 */
export async function fetchProducts({ signal } = {}) {
  const url = getProductsEndpointUrl();
  const headers = {
    Accept: 'application/json',
  };

  if (env.publicStorefrontKey) {
    headers['X-Storefront-Key'] = env.publicStorefrontKey;
  }

  const response = await fetch(url, { method: 'GET', headers, signal });

  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status} (${response.statusText || 'Error'})`);
  }

  const payload = await response.json();
  const list = extractProductList(payload);
  return list.map((item, idx) => normalizeProduct(item, idx));
}
