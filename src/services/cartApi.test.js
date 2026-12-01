import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addCartItem,
  clearServerCart,
  extractCartState,
  fetchCart,
  removeCartItem,
  updateCartItemQuantity,
} from './cartApi.js';

describe('extractCartState', () => {
  it('parses wrapped cart data.items and computes totals cleanly', () => {
    const state = extractCartState({
      success: true,
      data: {
        items: [
          {
            productId: 1,
            productName: 'iPhone',
            price: 50000,
            quantity: 2,
          },
        ],
        totalAmount: 100000,
        totalItems: 2,
      },
    });

    assert.equal(state.items.length, 1);
    assert.equal(state.items[0].productId, '1');
    assert.equal(state.items[0].name, 'iPhone');
    assert.equal(state.items[0].quantity, 2);
    assert.equal(state.itemCount, 2);
    assert.equal(state.subtotal, 100000);
  });

  it('filters out zero-quantity items and computes fallback totals', () => {
    const state = extractCartState({
      items: [
        { productId: 1, name: 'iPhone', price: 50000, quantity: 0 },
        { productId: 2, name: 'Case', price: 500, quantity: 3 },
      ],
    });

    assert.equal(state.items.length, 1);
    assert.equal(state.items[0].productId, '2');
    assert.equal(state.itemCount, 3);
    assert.equal(state.subtotal, 1500);
  });
});

describe('cartApi requests', () => {
  it('hits GET/POST/PATCH/DELETE cart endpoints with expected methods, paths, headers, and bodies', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async (url, init) => {
      calls.push({
        url,
        method: init.method,
        auth: init.headers.Authorization,
        body: init.body ? JSON.parse(init.body) : undefined,
      });

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            items: [{ productId: 1, name: 'iPhone', price: 50000, quantity: 2 }],
            totalAmount: 100000,
            totalItems: 2,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    try {
      const auth = { accessToken: 'jwt-token' };

      await fetchCart(auth);
      await addCartItem({ productId: '1', quantity: 2, ...auth });
      await updateCartItemQuantity({ productId: '1', quantity: 0, ...auth });
      await removeCartItem({ productId: '1', ...auth });
      await clearServerCart(auth);

      assert.equal(calls.length, 5);
      assert.equal(calls[0].method, 'GET');
      assert.ok(calls[0].url.endsWith('/api/cart'));
      assert.equal(calls[0].auth, 'Bearer jwt-token');

      assert.equal(calls[1].method, 'POST');
      assert.ok(calls[1].url.endsWith('/api/cart/items'));
      assert.deepEqual(calls[1].body, { productId: 1, quantity: 2 });

      assert.equal(calls[2].method, 'PATCH');
      assert.ok(calls[2].url.endsWith('/api/cart/items/1'));
      assert.deepEqual(calls[2].body, { quantity: 0 });

      assert.equal(calls[3].method, 'DELETE');
      assert.ok(calls[3].url.endsWith('/api/cart/items/1'));

      assert.equal(calls[4].method, 'DELETE');
      assert.ok(calls[4].url.endsWith('/api/cart'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
