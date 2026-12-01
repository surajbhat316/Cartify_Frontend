import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '../config/env.js';
import { fetchProducts } from '../services/productApi.js';

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Fetches and manages paginated, server-searchable product state from the Spring Boot backend.
 * @param {{ accessToken?: string, onUnauthorizedRefresh?: () => Promise<string | null> }} [auth]
 */
export function useProducts({ accessToken = '', onUnauthorizedRefresh } = {}) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(env.productsPageSize);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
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

  const tokenRef = useRef(accessToken);
  const refreshRef = useRef(onUnauthorizedRefresh);
  tokenRef.current = accessToken;
  refreshRef.current = onUnauthorizedRefresh;

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === activeSearch) return undefined;

    const timer = window.setTimeout(() => {
      setPage(0);
      setActiveSearch(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, activeSearch]);

  const loadPage = useCallback(async (targetPage, targetSize, searchTerm, signal) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await fetchProducts({
        page: targetPage,
        size: targetSize,
        search: searchTerm,
        accessToken: tokenRef.current,
        onUnauthorizedRefresh: refreshRef.current,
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
    loadPage(page, pageSize, activeSearch, controller.signal);
    return () => controller.abort();
  }, [loadPage, page, pageSize, activeSearch]);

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

  const updateSearch = useCallback((value) => {
    setSearchInput(value);
  }, []);

  const submitSearchNow = useCallback(() => {
    const trimmed = searchInput.trim();
    setPage(0);
    setActiveSearch(trimmed);
  }, [searchInput]);

  const clearSearch = useCallback(() => {
    setSearchInput('');
    setPage(0);
    setActiveSearch('');
  }, []);

  const refetch = useCallback(() => {
    return loadPage(page, pageSize, activeSearch);
  }, [loadPage, page, pageSize, activeSearch]);

  return {
    products: pagination.items,
    page: pagination.page,
    pageSize,
    totalElements: pagination.totalElements,
    totalPages: pagination.totalPages,
    isLastPage: pagination.last,
    searchQuery: searchInput,
    activeSearch,
    isLoading,
    error,
    goToPage,
    changePageSize,
    updateSearch,
    submitSearchNow,
    clearSearch,
    refetch,
  };
}
