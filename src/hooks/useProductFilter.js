import { useCallback, useMemo, useState } from 'react';

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default Order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

/**
 * Manages dynamic category tabs, search query, and sort order for backend products.
 * @param {Array} products
 */
export function useProductFilter(products) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const categories = useMemo(() => {
    const unique = new Set();
    for (const product of products) {
      if (product.category) {
        unique.add(product.category);
      }
    }
    return ['All', ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery) ||
        product.brand.toLowerCase().includes(normalizedQuery)
      );
    });

    const sorted = [...matched];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'default':
      default:
        break;
    }

    return sorted;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const resetFilters = useCallback(() => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('default');
  }, []);

  return {
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    filteredProducts,
    resetFilters,
  };
}
