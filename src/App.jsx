import { useCallback, useState } from 'react';
import { AuthModal } from './components/AuthModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';
import { Navbar } from './components/Navbar.jsx';
import { OrdersDrawer } from './components/OrdersDrawer.jsx';
import { ProductGrid } from './components/ProductGrid.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { WelcomeHero } from './components/WelcomeHero.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useCart } from './hooks/useCart.js';
import { useOrders } from './hooks/useOrders.js';
import { useProductFilter } from './hooks/useProductFilter.js';
import { useProducts } from './hooks/useProducts.js';
import { scrollToSection } from './utils/scroll.js';

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [pendingBagProduct, setPendingBagProduct] = useState(null);
  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    mode: 'login',
    notice: '',
  });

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
  const cart = useCart({
    accessToken: auth.accessToken,
    isAuthenticated: auth.isAuthenticated,
    onUnauthorizedRefresh: handleUnauthorizedRefresh,
  });

  const orders = useOrders({
    accessToken: auth.accessToken,
    isAuthenticated: auth.isAuthenticated,
    onUnauthorizedRefresh: handleUnauthorizedRefresh,
    onOrderPlaced: cart.reloadCart,
  });

  function openAuthModal(mode = 'login', notice = '') {
    setAuthModalState({ isOpen: true, mode, notice });
  }

  async function handleAddToBag(product) {
    if (!auth.isAuthenticated) {
      setPendingBagProduct(product);
      openAuthModal('login', `Sign in to add "${product.name}" to your bag.`);
      return { requiresAuth: true };
    }
    return cart.addItem(product, 1);
  }

  async function completePendingBagItem(session) {
    if (!pendingBagProduct) return;
    const itemToAdd = pendingBagProduct;
    setPendingBagProduct(null);
    const result = await cart.addItem(itemToAdd, 1, session?.accessToken);
    if (result?.ok) {
      setIsCartOpen(true);
    }
  }

  async function handleLogin(credentials) {
    const session = await auth.login(credentials);
    await completePendingBagItem(session);
  }

  async function handleRegister(details) {
    const session = await auth.register(details);
    await completePendingBagItem(session);
  }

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
        onOpenAuth={(mode) => openAuthModal(mode)}
        onLogout={auth.logout}
        orderCount={orders.orderCount}
        onOpenOrders={() => setIsOrdersOpen(true)}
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
          onAddToCart={handleAddToBag}
          onQuickView={setInspectedProduct}
        />
      </main>

      <Footer />

      <AuthModal
        isOpen={authModalState.isOpen}
        initialMode={authModalState.mode}
        notice={authModalState.notice}
        isSubmitting={auth.isSubmitting}
        serverError={auth.authError}
        onClearError={auth.clearError}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onClose={() => {
          setPendingBagProduct(null);
          setAuthModalState((prev) => ({ ...prev, isOpen: false, notice: '' }));
        }}
      />

      <ProductModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={async (product) => {
          const result = await handleAddToBag(product);
          if (result?.ok) {
            setIsCartOpen(true);
          }
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        isAuthenticated={auth.isAuthenticated}
        items={cart.items}
        subtotal={cart.subtotal}
        remainingForFreeShipping={cart.remainingForFreeShipping}
        freeShippingProgress={cart.freeShippingProgress}
        isLoading={cart.isLoading}
        isMutating={cart.isMutating}
        isPlacingOrder={orders.isPlacingOrder}
        cartError={cart.cartError}
        onClearError={cart.clearCartError}
        onOpenAuth={(mode) => openAuthModal(mode)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onPlaceOrder={orders.submitOrder}
      />

      <OrdersDrawer
        isOpen={isOrdersOpen}
        isAuthenticated={auth.isAuthenticated}
        orders={orders.orders}
        isLoading={orders.isLoading}
        orderError={orders.orderError}
        onClearError={orders.clearOrderError}
        onRefresh={orders.reloadOrders}
        onOpenAuth={(mode) => openAuthModal(mode)}
        onClose={() => setIsOrdersOpen(false)}
      />
    </>
  );
}
