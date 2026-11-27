import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';
import { Navbar } from './components/Navbar.jsx';
import { ProductGrid } from './components/ProductGrid.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { WelcomeHero } from './components/WelcomeHero.jsx';
import { useCart } from './hooks/useCart.js';
import { useProductFilter } from './hooks/useProductFilter.js';
import { useProducts } from './hooks/useProducts.js';
import { scrollToSection } from './utils/scroll.js';

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState(null);

  const {
    products,
    page,
    pageSize,
    totalElements,
    totalPages,
    isLastPage,
    isLoading,
    error,
    goToPage,
    changePageSize,
    refetch,
  } = useProducts();
  const filter = useProductFilter(products);
  const cart = useCart();

  function handlePageChange(nextPage) {
    filter.setSelectedCategory('All');
    goToPage(nextPage);
    scrollToSection('products');
  }

  function handlePageSizeChange(nextSize) {
    filter.setSelectedCategory('All');
    changePageSize(nextSize);
  }

  return (
    <>
      <Navbar
        searchQuery={filter.searchQuery}
        onSearchChange={filter.setSearchQuery}
        cartCount={cart.itemCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <WelcomeHero productCount={totalElements} isLoading={isLoading} />

        <ProductGrid
          products={filter.filteredProducts}
          pageCount={products.length}
          totalCount={totalElements}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          isLastPage={isLastPage}
          isLoading={isLoading}
          error={error}
          categories={filter.categories}
          selectedCategory={filter.selectedCategory}
          onSelectCategory={filter.setSelectedCategory}
          sortBy={filter.sortBy}
          onSortChange={filter.setSortBy}
          onResetFilters={filter.resetFilters}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onRetry={refetch}
          onAddToCart={cart.addItem}
          onQuickView={setInspectedProduct}
        />
      </main>

      <Footer />

      <ProductModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={(product) => {
          cart.addItem(product);
          setIsCartOpen(true);
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart.items}
        subtotal={cart.subtotal}
        remainingForFreeShipping={cart.remainingForFreeShipping}
        freeShippingProgress={cart.freeShippingProgress}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
      />
    </>
  );
}
