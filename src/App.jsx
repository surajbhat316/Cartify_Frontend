import { useCallback, useState } from 'react';
import { AuthModal } from './components/AuthModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';
import { Navbar } from './components/Navbar.jsx';
import { ProductGrid } from './components/ProductGrid.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { WelcomeHero } from './components/WelcomeHero.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useCart } from './hooks/useCart.js';
import { useProductFilter } from './hooks/useProductFilter.js';
import { useProducts } from './hooks/useProducts.js';
import { scrollToSection } from './utils/scroll.js';

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [authModalState, setAuthModalState] = useState({ isOpen: false, mode: 'login' });

  const auth = useAuth();

  const handleUnauthorizedRefresh = useCallback(async () => {
    const refreshed = await auth.refresh();
    return refreshed?.accessToken || null;
  }, [auth.refresh]);

  const {
    products,
    page,
    pageSize,
    totalElements,
    totalPages,
    isLastPage,
    searchQuery,
    activeSearch,
    isLoading,
    error,
    goToPage,
    changePageSize,
    updateSearch,
    submitSearchNow,
    clearSearch,
    refetch,
  } = useProducts({
    accessToken: auth.accessToken,
    onUnauthorizedRefresh: handleUnauthorizedRefresh,
  });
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

  function handleSearchChange(value) {
    filter.setSelectedCategory('All');
    updateSearch(value);
  }

  function handleSearchSubmit() {
    filter.setSelectedCategory('All');
    submitSearchNow();
    scrollToSection('products');
  }

  function handleClearSearch() {
    filter.setSelectedCategory('All');
    clearSearch();
  }

  return (
    <>
      <Navbar
        user={auth.user}
        isAuthenticated={auth.isAuthenticated}
        isAuthSubmitting={auth.isSubmitting}
        onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
        onLogout={auth.logout}
        cartCount={cart.itemCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <WelcomeHero
          productCount={totalElements}
          isLoading={isLoading}
          userName={auth.user?.name}
        />

        <ProductGrid
          products={filter.filteredProducts}
          pageCount={products.length}
          totalCount={totalElements}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          isLastPage={isLastPage}
          searchQuery={searchQuery}
          activeSearch={activeSearch}
          isLoading={isLoading}
          error={error}
          categories={filter.categories}
          selectedCategory={filter.selectedCategory}
          onSelectCategory={filter.setSelectedCategory}
          sortBy={filter.sortBy}
          onSortChange={filter.setSortBy}
          onSearchChange={handleSearchChange}
          onSearchSubmit={handleSearchSubmit}
          onClearSearch={handleClearSearch}
          onResetFilters={filter.resetFilters}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onRetry={refetch}
          onAddToCart={cart.addItem}
          onQuickView={setInspectedProduct}
        />
      </main>

      <Footer />

      <AuthModal
        isOpen={authModalState.isOpen}
        initialMode={authModalState.mode}
        isSubmitting={auth.isSubmitting}
        serverError={auth.authError}
        onClearError={auth.clearError}
        onLogin={auth.login}
        onRegister={auth.register}
        onClose={() => setAuthModalState((prev) => ({ ...prev, isOpen: false }))}
      />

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
