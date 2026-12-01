import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { env } from '../config/env.js';
import {
  addCartItem,
  clearServerCart,
  fetchCart,
  removeCartItem,
  updateCartItemQuantity,
} from '../services/cartApi.js';

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
};

/**
 * Manages Cartify shopping bag state backed by the Spring Boot /api/cart endpoints.
 * Requires an authenticated session token.
 */
export function useCart({ accessToken = '', isAuthenticated = false, onUnauthorizedRefresh } = {}) {
  const [cartState, setCartState] = useState(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [cartError, setCartError] = useState('');

  const tokenRef = useRef(accessToken);
  const refreshRef = useRef(onUnauthorizedRefresh);
  tokenRef.current = accessToken;
  refreshRef.current = onUnauthorizedRefresh;

  const loadCart = useCallback(async (signal) => {
    if (!tokenRef.current) {
      setCartState(EMPTY_CART);
      return EMPTY_CART;
    }

    setIsLoading(true);
    setCartError('');
    try {
      const next = await fetchCart({
        accessToken: tokenRef.current,
        onUnauthorizedRefresh: refreshRef.current,
        signal,
      });
      setCartState(next);
      return next;
    } catch (err) {
      if (err?.name === 'AbortError') return null;
      setCartError(err instanceof Error ? err.message : 'Failed to load shopping bag.');
      return null;
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      setCartState(EMPTY_CART);
      setCartError('');
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    loadCart(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, accessToken, loadCart]);

  const runMutation = useCallback(
    async (mutationFn, explicitToken) => {
      const activeToken = explicitToken || tokenRef.current;
      if (!activeToken) {
        return { requiresAuth: true };
      }

      setIsMutating(true);
      setCartError('');
      try {
        const result = await mutationFn({
          accessToken: activeToken,
          onUnauthorizedRefresh: refreshRef.current,
        });
        if (result) {
          setCartState(result);
        } else {
          const synced = await fetchCart({
            accessToken: activeToken,
            onUnauthorizedRefresh: refreshRef.current,
          });
          setCartState(synced);
        }
        return { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Cart update failed.';
        setCartError(message);
        return { ok: false, error: message };
      } finally {
        setIsMutating(false);
      }
    },
    []
  );

  const addItem = useCallback(
    async (product, quantity = 1, overrideToken = '') => {
      if (!product?.inStock) return { ok: false };
      return runMutation(
        (auth) =>
          addCartItem({
            productId: product.id,
            quantity,
            ...auth,
          }),
        overrideToken
      );
    },
    [runMutation]
  );

  const updateQuantity = useCallback(
    async (productId, delta) => {
      const target = cartState.items.find((entry) => entry.productId === String(productId));
      if (!target) return { ok: false };

      const nextQuantity = Math.max(0, target.quantity + delta);
      return runMutation((auth) =>
        updateCartItemQuantity({
          productId: target.productId,
          quantity: nextQuantity,
          ...auth,
        })
      );
    },
    [cartState.items, runMutation]
  );

  const removeItem = useCallback(
    async (productId) => {
      return runMutation((auth) =>
        removeCartItem({
          productId,
          ...auth,
        })
      );
    },
    [runMutation]
  );

  const clearCart = useCallback(async () => {
    return runMutation((auth) => clearServerCart(auth));
  }, [runMutation]);

  const clearCartError = useCallback(() => {
    setCartError('');
  }, []);

  const summary = useMemo(() => {
    const remainingForFreeShipping = Math.max(0, env.freeShippingThreshold - cartState.subtotal);
    const freeShippingProgress = Math.min(
      100,
      Math.round((cartState.subtotal / env.freeShippingThreshold) * 100)
    );

    return {
      remainingForFreeShipping,
      freeShippingProgress,
    };
  }, [cartState.subtotal]);

  return {
    items: cartState.items,
    itemCount: cartState.itemCount,
    subtotal: cartState.subtotal,
    isLoading,
    isMutating,
    cartError,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    reloadCart: loadCart,
    clearCartError,
    ...summary,
  };
}
