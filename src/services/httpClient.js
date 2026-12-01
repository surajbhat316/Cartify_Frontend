import { env } from '../config/env.js';

export async function safeParseJson(response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function extractErrorMessage(payload, fallbackStatus) {
  if (payload && typeof payload === 'object') {
    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error.trim();
    }
    if (payload.data && typeof payload.data.message === 'string' && payload.data.message.trim()) {
      return payload.data.message.trim();
    }
  }
  return fallbackStatus;
}

/**
 * Executes a JSON HTTP request against the Spring Boot backend with optional
 * Bearer authentication and single-retry token refresh on HTTP 401.
 */
export async function apiRequest(
  url,
  { method = 'GET', body, accessToken = '', onUnauthorizedRefresh, signal } = {}
) {
  function buildInit(token) {
    const headers = {
      Accept: 'application/json',
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (env.publicStorefrontKey) {
      headers['X-Storefront-Key'] = env.publicStorefrontKey;
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const init = { method, headers, signal };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }
    return init;
  }

  let response = await fetch(url, buildInit(accessToken));

  if (response.status === 401 && accessToken && typeof onUnauthorizedRefresh === 'function') {
    const freshToken = await onUnauthorizedRefresh();
    if (freshToken) {
      response = await fetch(url, buildInit(freshToken));
    }
  }

  const payload = await safeParseJson(response);

  if (!response.ok) {
    const error = new Error(
      extractErrorMessage(
        payload,
        `Request failed with HTTP ${response.status} (${response.statusText || 'Error'})`
      )
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}
