import { useCallback, useMemo, useState } from 'react';

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default Order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

/**
 * Manages category tabs and sort order for the current page of backend products.
 * Search is delegated to the Spring Boot backend API.
 * @param {Array} products
 */
export function useProductFilter(products) {
  const [selectedCategory, setSelectedCategory] = useState('All');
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
    const matched = products.filter(
      (product) => selectedCategory === 'All' || product.category === selectedCategory
    );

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
  }, [products, selectedCategory, sortBy]);

  const resetFilters = useCallback(() => {
    setSelectedCategory('All');
    setSortBy('default');
  }, []);

  return {
    categories,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    filteredProducts,
    resetFilters,
  };
}
