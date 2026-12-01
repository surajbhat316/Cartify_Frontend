import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractOrder,
  extractOrdersList,
  fetchOrders,
  placeOrder,
} from './orderApi.js';

describe('extractOrder & extractOrdersList', () => {
  it('parses a wrapped created order response', () => {
    const order = extractOrder({
      success: true,
      data: {
        orderId: 101,
        status: 'PLACED',
        shippingAddress: '221B Baker Street',
        totalAmount: 50000,
        items: [{ productId: 1, productName: 'iPhone', quantity: 1, price: 50000 }],
      },
    });

    assert.equal(order.id, '101');
    assert.equal(order.status, 'PLACED');
    assert.equal(order.shippingAddress, '221B Baker Street');
    assert.equal(order.totalAmount, 50000);
    assert.equal(order.items[0].name, 'iPhone');
  });

  it('parses wrapped array and paginated orders list responses', () => {
    const listFromArray = extractOrdersList({
      success: true,
      data: [{ id: 1, shippingAddress: '221B Baker Street', totalAmount: 100 }],
    });
    assert.equal(listFromArray.length, 1);

    const listFromPaginated = extractOrdersList({
      success: true,
      data: { items: [{ id: 2, shippingAddress: '10 Downing St', totalAmount: 250 }] },
    });
    assert.equal(listFromPaginated[0].id, '2');
  });
});

describe('orderApi requests', () => {
  it('calls POST /api/orders and GET /api/orders with Bearer token', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async (url, init) => {
      calls.push({
        url,
        method: init.method,
        auth: init.headers.Authorization,
        body: init.body ? JSON.parse(init.body) : undefined,
      });

      const body =
        init.method === 'POST'
          ? { success: true, data: { id: 10, shippingAddress: '221B Baker Street', totalAmount: 50000 } }
          : { success: true, data: [{ id: 10, shippingAddress: '221B Baker Street', totalAmount: 50000 }] };

      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    try {
      await placeOrder({ shippingAddress: '  221B Baker Street ', accessToken: 'jwt-123' });
      const orders = await fetchOrders({ accessToken: 'jwt-123' });

      assert.equal(calls.length, 2);
      assert.equal(calls[0].method, 'POST');
      assert.ok(calls[0].url.endsWith('/api/orders'));
      assert.equal(calls[0].auth, 'Bearer jwt-123');
      assert.deepEqual(calls[0].body, { shippingAddress: '221B Baker Street' });

      assert.equal(calls[1].method, 'GET');
      assert.ok(calls[1].url.endsWith('/api/orders'));
      assert.equal(orders.length, 1);
      assert.equal(orders[0].id, '10');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
