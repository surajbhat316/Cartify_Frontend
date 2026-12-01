import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractAuthSession, logoutUser } from './authApi.js';

describe('extractAuthSession', () => {
  it('parses the Spring Boot register/login/refresh response payload', () => {
    const session = extractAuthSession({
      success: true,
      timestamp: '2026-12-01T17:06:08.4092953',
      data: {
        accessToken: 'eyJhbGciOiJIUzM4NCJ9.mock.token',
        refreshToken: 'fa139a49-e793-4116-8766-283a4e8e6866',
        name: 'Avineet',
        email: 'avineet@cartify.com',
        role: 'ROLE_USER',
      },
    });

    assert.equal(session.accessToken, 'eyJhbGciOiJIUzM4NCJ9.mock.token');
    assert.equal(session.refreshToken, 'fa139a49-e793-4116-8766-283a4e8e6866');
    assert.deepEqual(session.user, {
      name: 'Avineet',
      email: 'avineet@cartify.com',
      role: 'ROLE_USER',
    });
  });

  it('throws backend error message when success is false', () => {
    assert.throws(
      () => extractAuthSession({ success: false, message: 'Invalid email or password' }),
      /Invalid email or password/
    );
  });

  it('throws when accessToken is missing', () => {
    assert.throws(
      () => extractAuthSession({ success: true, data: { email: 'avineet@cartify.com' } }),
      /missing an access token/
    );
  });
});

describe('logoutUser', () => {
  it('refreshes the session and retries logout when the access token returns 401', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async (url, options) => {
      calls.push({ url, body: JSON.parse(options.body), auth: options.headers.Authorization });

      if (calls.length === 1) {
        return new Response(JSON.stringify({ message: 'Token expired' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (calls.length === 2) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              accessToken: 'fresh-access-token',
              refreshToken: 'fresh-refresh-token',
              name: 'Avineet',
              email: 'avineet@cartify.com',
              role: 'ROLE_USER',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    try {
      await logoutUser({
        refreshToken: 'old-refresh-token',
        accessToken: 'expired-access-token',
      });

      assert.equal(calls.length, 3);
      assert.ok(calls[0].url.endsWith('/api/auth/logout'));
      assert.equal(calls[0].auth, 'Bearer expired-access-token');
      assert.ok(calls[1].url.endsWith('/api/auth/refresh'));
      assert.deepEqual(calls[1].body, { refreshToken: 'old-refresh-token' });
      assert.ok(calls[2].url.endsWith('/api/auth/logout'));
      assert.equal(calls[2].auth, 'Bearer fresh-access-token');
      assert.deepEqual(calls[2].body, { refreshToken: 'fresh-refresh-token' });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
