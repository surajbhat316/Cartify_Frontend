import { env } from '../config/env.js';
import { apiRequest, extractErrorMessage } from './httpClient.js';

function buildCartUrl(suffix = '') {
  return `${env.apiBaseUrl}${env.cartEndpoint}${suffix}`;
}

function toApiProductId(productId) {
  const numeric = Number(productId);
  return Number.isInteger(numeric) && String(numeric) === String(productId).trim()
    ? numeric
    : productId;
}

function normalizeCartItem(raw, index = 0) {
  const productObj = raw.product && typeof raw.product === 'object' ? raw.product : {};
  const rawProductId =
    raw.productId ?? productObj.productId ?? productObj.id ?? raw.id ?? `item-${index}`;
  const itemId = raw.cartItemId ?? raw.itemId ?? raw.id ?? rawProductId;

  const price = Number(raw.price ?? raw.unitPrice ?? productObj.price ?? 0);
  const quantity = Math.max(0, Math.floor(Number(raw.quantity ?? 1) || 0));
  const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
  const lineTotalRaw = Number(raw.subtotal ?? raw.lineTotal ?? raw.totalPrice);
  const lineTotal =
    Number.isFinite(lineTotalRaw) && lineTotalRaw >= 0 ? lineTotalRaw : safePrice * quantity;

  return {
    id: String(itemId),
    productId: String(rawProductId),
    name: String(
      raw.productName ?? raw.name ?? raw.title ?? productObj.name ?? productObj.title ?? 'Product'
    ).trim(),
    category: String(
      raw.category ?? raw.categoryName ?? productObj.category ?? productObj.categoryName ?? 'General'
    ).trim(),
    price: safePrice,
    quantity,
    lineTotal,
  };
}

/**
 * Normalizes Spring Boot cart API payloads:
 * - { success: true, data: { items: [...], totalAmount, totalItems } }
 * - { items: [...] } or { cartItems: [...] } or [...]
 * Returns null when payload contains no cart data (e.g. empty 200/204 mutation response).
 * @param {unknown} payload
 */
export function extractCartState(payload) {
  if (payload === null || payload === undefined) {
    return null;
  }

  if (typeof payload === 'object' && payload.success === false) {
    throw new Error(extractErrorMessage(payload, 'Cart operation failed.'));
  }

  const source =
    payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload;

  if (source === null || source === undefined) {
    return null;
  }

  let rawItems = null;
  if (Array.isArray(source)) {
    rawItems = source;
  } else if (source && typeof source === 'object') {
    if (Array.isArray(source.items)) {
      rawItems = source.items;
    } else if (Array.isArray(source.cartItems)) {
      rawItems = source.cartItems;
    }
  }

  if (!rawItems) {
    return null;
  }

  const items = rawItems
    .map((entry, idx) => normalizeCartItem(entry, idx))
    .filter((entry) => entry.quantity > 0);

  const computedCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const computedSubtotal = items.reduce((sum, entry) => sum + entry.lineTotal, 0);

  const serverSubtotal = Number(
    source?.totalAmount ?? source?.subtotal ?? source?.totalPrice
  );
  const serverCount = Number(source?.totalItems ?? source?.itemCount);

  return {
    items,
    itemCount: Number.isFinite(serverCount) && serverCount >= 0 ? serverCount : computedCount,
    subtotal:
      Number.isFinite(serverSubtotal) && serverSubtotal >= 0 ? serverSubtotal : computedSubtotal,
  };
}

/**
 * GET /api/cart
 */
export async function fetchCart({ accessToken, onUnauthorizedRefresh, signal }) {
  const payload = await apiRequest(buildCartUrl(), {
    method: 'GET',
    accessToken,
    onUnauthorizedRefresh,
    signal,
  });
  return extractCartState(payload) ?? { items: [], itemCount: 0, subtotal: 0 };
}

/**
 * POST /api/cart/items with { productId, quantity }
 */
export async function addCartItem({
  productId,
  quantity = 1,
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  const payload = await apiRequest(buildCartUrl('/items'), {
    method: 'POST',
    body: {
      productId: toApiProductId(productId),
      quantity,
    },
    accessToken,
    onUnauthorizedRefresh,
    signal,
  });
  return extractCartState(payload);
}

/**
 * PATCH /api/cart/items/{productId} with { quantity }
 */
export async function updateCartItemQuantity({
  productId,
  quantity,
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  const payload = await apiRequest(
    buildCartUrl(`/items/${encodeURIComponent(String(productId))}`),
    {
      method: 'PATCH',
      body: { quantity },
      accessToken,
      onUnauthorizedRefresh,
      signal,
    }
  );
  return extractCartState(payload);
}

/**
 * DELETE /api/cart/items/{productId}
 */
export async function removeCartItem({
  productId,
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  const payload = await apiRequest(
    buildCartUrl(`/items/${encodeURIComponent(String(productId))}`),
    {
      method: 'DELETE',
      accessToken,
      onUnauthorizedRefresh,
      signal,
    }
  );
  return extractCartState(payload);
}

/**
 * DELETE /api/cart
 */
export async function clearServerCart({
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  await apiRequest(buildCartUrl(), {
    method: 'DELETE',
    accessToken,
    onUnauthorizedRefresh,
    signal,
  });
  return { items: [], itemCount: 0, subtotal: 0 };
}
