import { env } from '../config/env.js';
import { apiRequest, extractErrorMessage } from './httpClient.js';

function buildOrdersUrl() {
  return `${env.apiBaseUrl}${env.ordersEndpoint}`;
}

function normalizeOrderItem(raw, index = 0) {
  const productObj = raw.product && typeof raw.product === 'object' ? raw.product : {};
  const quantity = Math.max(1, Math.floor(Number(raw.quantity ?? 1) || 1));
  const unitPrice = Number(raw.price ?? raw.unitPrice ?? productObj.price ?? 0);
  const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;
  const subtotalRaw = Number(raw.subtotal ?? raw.lineTotal ?? raw.totalPrice);
  const lineTotal =
    Number.isFinite(subtotalRaw) && subtotalRaw >= 0 ? subtotalRaw : safePrice * quantity;

  return {
    id: String(raw.id ?? raw.orderItemId ?? raw.productId ?? `order-item-${index}`),
    productId: String(raw.productId ?? productObj.productId ?? productObj.id ?? ''),
    name: String(
      raw.productName ?? raw.name ?? raw.title ?? productObj.name ?? 'Item'
    ).trim(),
    quantity,
    price: safePrice,
    lineTotal,
  };
}

export function normalizeOrder(raw, index = 0) {
  const id = raw.id ?? raw.orderId ?? `order-${index}`;
  const rawItems = Array.isArray(raw.items)
    ? raw.items
    : Array.isArray(raw.orderItems)
      ? raw.orderItems
      : [];
  const items = rawItems.map((entry, idx) => normalizeOrderItem(entry, idx));

  const computedTotal = items.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const rawTotal = Number(raw.totalAmount ?? raw.totalPrice ?? raw.total);
  const totalAmount =
    Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : computedTotal;

  return {
    id: String(id),
    orderNumber: String(raw.orderNumber ?? id),
    status: String(raw.status ?? raw.orderStatus ?? 'PLACED').trim(),
    shippingAddress: String(raw.shippingAddress ?? raw.address ?? '').trim(),
    createdAt: raw.createdAt ?? raw.orderDate ?? raw.timestamp ?? '',
    totalAmount,
    items,
  };
}

/**
 * Extracts a single created order from POST /api/orders response.
 * @param {unknown} payload
 */
export function extractOrder(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Unexpected response format from order API.');
  }
  if (payload.success === false) {
    throw new Error(extractErrorMessage(payload, 'Could not place order.'));
  }

  const source =
    payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
      ? payload.data
      : payload;

  return normalizeOrder(source);
}

/**
 * Extracts a list of orders from GET /api/orders response.
 * Supports { success: true, data: [...] }, { data: { items: [...] } },
 * Spring Data Page { content: [...] }, or direct arrays [...].
 * @param {unknown} payload
 */
export function extractOrdersList(payload) {
  if (payload && typeof payload === 'object' && payload.success === false) {
    throw new Error(extractErrorMessage(payload, 'Could not load orders.'));
  }

  let rawOrders = null;
  if (Array.isArray(payload)) {
    rawOrders = payload;
  } else if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.data)) {
      rawOrders = payload.data;
    } else if (payload.data && typeof payload.data === 'object') {
      if (Array.isArray(payload.data.items)) {
        rawOrders = payload.data.items;
      } else if (Array.isArray(payload.data.content)) {
        rawOrders = payload.data.content;
      } else if (Array.isArray(payload.data.orders)) {
        rawOrders = payload.data.orders;
      }
    } else if (Array.isArray(payload.content)) {
      rawOrders = payload.content;
    } else if (Array.isArray(payload.items)) {
      rawOrders = payload.items;
    } else if (Array.isArray(payload.orders)) {
      rawOrders = payload.orders;
    }
  }

  if (!rawOrders) {
    throw new Error('Unexpected response format from orders API.');
  }

  return rawOrders.map((entry, idx) => normalizeOrder(entry, idx));
}

/**
 * POST /api/orders with { shippingAddress }
 */
export async function placeOrder({
  shippingAddress,
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  const payload = await apiRequest(buildOrdersUrl(), {
    method: 'POST',
    body: { shippingAddress: shippingAddress.trim() },
    accessToken,
    onUnauthorizedRefresh,
    signal,
  });
  return extractOrder(payload);
}

/**
 * GET /api/orders
 */
export async function fetchOrders({
  accessToken,
  onUnauthorizedRefresh,
  signal,
}) {
  const payload = await apiRequest(buildOrdersUrl(), {
    method: 'GET',
    accessToken,
    onUnauthorizedRefresh,
    signal,
  });
  return extractOrdersList(payload);
}
