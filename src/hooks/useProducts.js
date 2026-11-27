import { useCallback, useEffect, useState } from 'react';
import { env } from '../config/env.js';
import { fetchProducts } from '../services/productApi.js';

/**
 * Fetches and manages paginated product state from the Spring Boot backend.
 */
export function useProducts() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(env.productsPageSize);
  const [pagination, setPagination] = useState({
    items: [],
    page: 0,
    size: env.productsPageSize,
    totalElements: 0,
    totalPages: 1,
    last: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPage = useCallback(async (targetPage, targetSize, signal) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await fetchProducts({
        page: targetPage,
        size: targetSize,
        signal,
      });
      setPagination(result);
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
    loadPage(page, pageSize, controller.signal);
    return () => controller.abort();
  }, [loadPage, page, pageSize]);

  const goToPage = useCallback((nextPage) => {
    setPage((current) => {
      const clamped = Math.max(0, nextPage);
      return clamped === current ? current : clamped;
    });
  }, []);

  const changePageSize = useCallback((nextSize) => {
    const parsed = Number(nextSize);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setPageSize(parsed);
    setPage(0);
  }, []);

  const refetch = useCallback(() => {
    return loadPage(page, pageSize);
  }, [loadPage, page, pageSize]);

  return {
    products: pagination.items,
    page: pagination.page,
    pageSize,
    totalElements: pagination.totalElements,
    totalPages: pagination.totalPages,
    isLastPage: pagination.last,
    isLoading,
    error,
    goToPage,
    changePageSize,
    refetch,
  };
}
