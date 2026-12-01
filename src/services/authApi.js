import { env } from '../config/env.js';
import { apiRequest, extractErrorMessage } from './httpClient.js';

function buildAuthUrl(endpoint) {
  return `${env.apiBaseUrl}${endpoint}`;
}

/**
 * Extracts normalized session state from the Spring Boot auth response:
 * { success: true, data: { accessToken, refreshToken, name, email, role } }
 * @param {unknown} payload
 */
export function extractAuthSession(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Unexpected response format from authentication API.');
  }

  if (payload.success === false) {
    throw new Error(extractErrorMessage(payload, 'Authentication request failed.'));
  }

  const source =
    payload.data && typeof payload.data === 'object' ? payload.data : payload;

  const accessToken = typeof source.accessToken === 'string' ? source.accessToken.trim() : '';
  const refreshToken = typeof source.refreshToken === 'string' ? source.refreshToken.trim() : '';

  if (!accessToken) {
    throw new Error('Authentication response is missing an access token.');
  }

  return {
    accessToken,
    refreshToken,
    user: {
      name: String(source.name ?? '').trim() || 'Customer',
      email: String(source.email ?? '').trim(),
      role: String(source.role ?? 'ROLE_USER').trim(),
    },
  };
}

/**
 * Registers a new user via POST /api/auth/register.
 * @param {{ name: string, email: string, password: string, signal?: AbortSignal }} params
 */
export async function registerUser({ name, email, password, signal }) {
  const payload = await apiRequest(buildAuthUrl(env.authRegisterEndpoint), {
    method: 'POST',
    body: {
      name: name.trim(),
      email: email.trim(),
      password,
    },
    signal,
  });
  return extractAuthSession(payload);
}

/**
 * Authenticates an existing user via POST /api/auth/login.
 * @param {{ email: string, password: string, signal?: AbortSignal }} params
 */
export async function loginUser({ email, password, signal }) {
  const payload = await apiRequest(buildAuthUrl(env.authLoginEndpoint), {
    method: 'POST',
    body: {
      email: email.trim(),
      password,
    },
    signal,
  });
  return extractAuthSession(payload);
}

/**
 * Refreshes an expired access token via POST /api/auth/refresh.
 * @param {{ refreshToken: string, signal?: AbortSignal }} params
 */
export async function refreshSession({ refreshToken, signal }) {
  const payload = await apiRequest(buildAuthUrl(env.authRefreshEndpoint), {
    method: 'POST',
    body: { refreshToken },
    signal,
  });
  return extractAuthSession(payload);
}

/**
 * Logs out the current user via POST /api/auth/logout with { refreshToken }.
 * If the access token has expired (HTTP 401), refreshes the session once via
 * POST /api/auth/refresh and retries logout with the fresh token pair.
 * @param {{ refreshToken: string, accessToken?: string, signal?: AbortSignal }} params
 */
export async function logoutUser({ refreshToken, accessToken = '', signal }) {
  if (!refreshToken) return;

  try {
    await apiRequest(buildAuthUrl(env.authLogoutEndpoint), {
      method: 'POST',
      body: { refreshToken },
      accessToken,
      signal,
    });
  } catch (err) {
    if (err?.status !== 401) {
      throw err;
    }

    const refreshed = await refreshSession({ refreshToken, signal });
    await apiRequest(buildAuthUrl(env.authLogoutEndpoint), {
      method: 'POST',
      body: { refreshToken: refreshed.refreshToken || refreshToken },
      accessToken: refreshed.accessToken,
      signal,
    });
  }
}
