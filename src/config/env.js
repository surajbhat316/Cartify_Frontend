/**
 * Parses a positive numeric environment variable with a safe fallback.
 * @param {string | undefined} rawValue
 * @param {number} fallback
 * @returns {number}
 */
function parsePositiveNumber(rawValue, fallback) {
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeEndpoint(endpoint, fallback) {
  const value = endpoint?.trim() || fallback;
  return value.startsWith('/') ? value : `/${value}`;
}

const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

/**
 * Centralized, frozen application configuration sourced from Vite `.env` variables.
 * Never store private server secrets in client-side `VITE_*` variables.
 */
export const env = Object.freeze({
  appName: metaEnv.VITE_APP_NAME?.trim() || 'Cartify',
  apiBaseUrl: (metaEnv.VITE_API_BASE_URL?.trim() || 'http://localhost:8080').replace(/\/+$/, ''),
  productsEndpoint: normalizeEndpoint(metaEnv.VITE_PRODUCTS_ENDPOINT, '/api/products'),
  productsPageSize: parsePositiveNumber(metaEnv.VITE_PRODUCTS_PAGE_SIZE, 6),
  authRegisterEndpoint: normalizeEndpoint(metaEnv.VITE_AUTH_REGISTER_ENDPOINT, '/api/auth/register'),
  authLoginEndpoint: normalizeEndpoint(metaEnv.VITE_AUTH_LOGIN_ENDPOINT, '/api/auth/login'),
  authRefreshEndpoint: normalizeEndpoint(metaEnv.VITE_AUTH_REFRESH_ENDPOINT, '/api/auth/refresh'),
  authLogoutEndpoint: normalizeEndpoint(metaEnv.VITE_AUTH_LOGOUT_ENDPOINT, '/api/auth/logout'),
  cartEndpoint: normalizeEndpoint(metaEnv.VITE_CART_ENDPOINT, '/api/cart'),
  ordersEndpoint: normalizeEndpoint(metaEnv.VITE_ORDERS_ENDPOINT, '/api/orders'),
  publicStorefrontKey: metaEnv.VITE_PUBLIC_STOREFRONT_KEY?.trim() || '',
  supportEmail: metaEnv.VITE_SUPPORT_EMAIL?.trim() || 'support@cartify.store',
  freeShippingThreshold: parsePositiveNumber(metaEnv.VITE_FREE_SHIPPING_THRESHOLD, 75),
});
