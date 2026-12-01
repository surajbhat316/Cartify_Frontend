import { env } from '../config/env.js';

function toNonNegativeInt(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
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
 * Extracts normalized products and pagination metadata from common Spring Boot responses:
 * - Standard wrapper: { success: true, data: { items: [...], page, size, totalElements, totalPages, last } }
 * - Spring Data Page<T>: { content: [...], number, size, totalElements, totalPages, last }
 * - Direct JSON array or wrapped { data: [...] } / { products: [...] }
 * @param {unknown} payload
 */
export function extractPaginatedProducts(payload) {
  if (payload && typeof payload === 'object' && payload.success === false) {
    throw new Error(String(payload.message || 'Backend returned an unsuccessful response.'));
  }

  let rawItems = null;
  let pageMeta = {};

  if (Array.isArray(payload)) {
    rawItems = payload;
  } else if (payload && typeof payload === 'object') {
    if (payload.data && typeof payload.data === 'object' && Array.isArray(payload.data.items)) {
      rawItems = payload.data.items;
      pageMeta = payload.data;
    } else if (Array.isArray(payload.items)) {
      rawItems = payload.items;
      pageMeta = payload;
    } else if (Array.isArray(payload.content)) {
      rawItems = payload.content;
      pageMeta = payload;
    } else if (Array.isArray(payload.data)) {
      rawItems = payload.data;
    } else if (Array.isArray(payload.products)) {
      rawItems = payload.products;
    }
  }

  if (!rawItems) {
    throw new Error('Unexpected response format from products API.');
  }

  const items = rawItems.map((item, idx) => normalizeProduct(item, idx));
  const page = toNonNegativeInt(pageMeta.page ?? pageMeta.number, 0);
  const size = toNonNegativeInt(pageMeta.size, items.length);
  const totalElements = toNonNegativeInt(pageMeta.totalElements, items.length);
  const totalPages = Math.max(
    1,
    toNonNegativeInt(pageMeta.totalPages, totalElements > 0 ? 1 : 0)
  );
  const last = typeof pageMeta.last === 'boolean' ? pageMeta.last : page >= totalPages - 1;

  return {
    items,
    page,
    size,
    totalElements,
    totalPages,
    last,
  };
}

/**
 * Builds the full products endpoint URL from environment configuration.
 * @param {{ page?: number, size?: number, search?: string }} [params]
 * @returns {string}
 */
export function getProductsEndpointUrl(params) {
  const baseUrl = `${env.apiBaseUrl}${env.productsEndpoint}`;
  if (!params) return baseUrl;

  const queryParams = new URLSearchParams();
  if (Number.isInteger(params.page) && params.page >= 0) {
    queryParams.set('page', String(params.page));
  }
  if (Number.isInteger(params.size) && params.size > 0) {
    queryParams.set('size', String(params.size));
  }
  const trimmedSearch = typeof params.search === 'string' ? params.search.trim() : '';
  if (trimmedSearch) {
    queryParams.set('search', trimmedSearch);
  }

  const query = queryParams.toString();
  if (!query) return baseUrl;
  return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${query}`;
}

/**
 * Fetches a page of products from the Spring Boot backend API.
 * Includes Bearer token if provided and retries once on 401 via onUnauthorizedRefresh.
 * @param {{
 *   page?: number,
 *   size?: number,
 *   search?: string,
 *   accessToken?: string,
 *   onUnauthorizedRefresh?: () => Promise<string | null>,
 *   signal?: AbortSignal,
 * }} [options]
 */
export async function fetchProducts({
  page = 0,
  size = env.productsPageSize,
  search = '',
  accessToken = '',
  onUnauthorizedRefresh,
  signal,
} = {}) {
  const url = getProductsEndpointUrl({ page, size, search });

  function buildHeaders(token) {
    const headers = { Accept: 'application/json' };
    if (env.publicStorefrontKey) {
      headers['X-Storefront-Key'] = env.publicStorefrontKey;
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  let response = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(accessToken),
    signal,
  });

  if (response.status === 401 && accessToken && typeof onUnauthorizedRefresh === 'function') {
    const freshToken = await onUnauthorizedRefresh();
    if (freshToken) {
      response = await fetch(url, {
        method: 'GET',
        headers: buildHeaders(freshToken),
        signal,
      });
    }
  }

  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status} (${response.statusText || 'Error'})`);
  }

  const payload = await response.json();
  return extractPaginatedProducts(payload);
}
