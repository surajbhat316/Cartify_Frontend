import { useCallback, useEffect, useState } from 'react';
import { fetchProducts } from '../services/productApi.js';

/**
 * Fetches and manages product list state from the Spring Boot backend.
 */
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async (signal) => {
    setIsLoading(true);
    setError('');
    try {
      const items = await fetchProducts({ signal });
      setProducts(items);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to load products from backend.');
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts]);

  const refetch = useCallback(() => {
    return loadProducts();
  }, [loadProducts]);

  return {
    products,
    isLoading,
    error,
    refetch,
  };
}
