import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchOrders, placeOrder } from '../services/orderApi.js';

/**
 * Manages authenticated user orders and checkout placement via /api/orders.
 */
export function useOrders({
  accessToken = '',
  isAuthenticated = false,
  onUnauthorizedRefresh,
  onOrderPlaced,
} = {}) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  const tokenRef = useRef(accessToken);
  const refreshRef = useRef(onUnauthorizedRefresh);
  const onPlacedRef = useRef(onOrderPlaced);
  tokenRef.current = accessToken;
  refreshRef.current = onUnauthorizedRefresh;
  onPlacedRef.current = onOrderPlaced;

  const loadOrders = useCallback(async (signal) => {
    if (!tokenRef.current) {
      setOrders([]);
      return [];
    }

    setIsLoading(true);
    setOrderError('');
    try {
      const list = await fetchOrders({
        accessToken: tokenRef.current,
        onUnauthorizedRefresh: refreshRef.current,
        signal,
      });
      setOrders(list);
      return list;
    } catch (err) {
      if (err?.name === 'AbortError') return [];
      setOrderError(err instanceof Error ? err.message : 'Failed to load orders.');
      return [];
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      setOrders([]);
      setOrderError('');
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    loadOrders(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, accessToken, loadOrders]);

  const submitOrder = useCallback(async (shippingAddress) => {
    if (!tokenRef.current) {
      return { ok: false, error: 'Please sign in to place an order.' };
    }

    setIsPlacingOrder(true);
    setOrderError('');
    try {
      const created = await placeOrder({
        shippingAddress,
        accessToken: tokenRef.current,
        onUnauthorizedRefresh: refreshRef.current,
      });
      await Promise.all([loadOrders(), onPlacedRef.current?.()]);
      return { ok: true, order: created };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to place order.';
      setOrderError(message);
      return { ok: false, error: message };
    } finally {
      setIsPlacingOrder(false);
    }
  }, [loadOrders]);

  const clearOrderError = useCallback(() => {
    setOrderError('');
  }, []);

  return {
    orders,
    orderCount: orders.length,
    isLoading,
    isPlacingOrder,
    orderError,
    submitOrder,
    reloadOrders: loadOrders,
    clearOrderError,
  };
}
