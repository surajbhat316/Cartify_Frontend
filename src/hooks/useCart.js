import { useCallback, useEffect, useMemo, useState } from 'react';
import { env } from '../config/env.js';

const STORAGE_KEY = 'cartify_bag_v1';

function readInitialCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Manages Cartify shopping bag state with safe localStorage persistence.
 */
export function useCart() {
  const [items, setItems] = useState(readInitialCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }, [items]);

  const addItem = useCallback((product) => {
    if (!product?.inStock) return;

    setItems((prev) => {
      const existing = prev.find((entry) => entry.productId === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.productId === product.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, delta) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.productId === productId ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((entry) => entry.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const subtotal = items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0);
    const remainingForFreeShipping = Math.max(0, env.freeShippingThreshold - subtotal);
    const freeShippingProgress = Math.min(
      100,
      Math.round((subtotal / env.freeShippingThreshold) * 100)
    );

    return {
      itemCount,
      subtotal,
      remainingForFreeShipping,
      freeShippingProgress,
    };
  }, [items]);

  return {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    ...summary,
  };
}
