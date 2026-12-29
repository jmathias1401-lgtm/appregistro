import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useProducts } from './hooks/useProducts';
import AppLayout from './layouts/AppLayout';
import AuthPage from './pages/AuthPage';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import { createEmptyFormData, formatVencimiento } from './utils/productUtils';
import type { Producto, ProductFormData } from './types';

function App() {
  const { token, sessionUser, logout } = useAuth();
  const [view, setView] = useState<'list' | 'create'>('list');
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(createEmptyFormData);

  const {
    products,
    catalogos,
    catalogosLoading,
    catalogosError,
    fetchCatalogos,
    loading,
    searchTerm,
    setSearchTerm,
    searchMode,
    setSearchMode,
    deleteProduct,
    refreshAll,
  } = useProducts(token, view);

  // ─── Navegar a la lista ───────────────────────────────────────────────────
  const goToList = () => {
    setView('list');
    setEditingProduct(null);
  };

  // ─── Abrir formulario de creación ─────────────────────────────────────────
  const handleStartCreate = () => {
    setEditingProduct(null);
    setFormData(createEmptyFormData());
    setView('create');
  };

  // ─── Abrir formulario de edición ──────────────────────────────────────────
  const handleEditProduct = (product: Producto) => {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre?.trim().toUpperCase() || '',
      codbarra: product.codbarra || '',
      vencimiento: formatVencimiento(product.vencimiento) || createEmptyFormData().vencimiento,
      ubicacion: product.ubicacion?.trim().toUpperCase() || '',
      idunidad: product.unidadmedida?.idunidadmedida
        ? String(product.unidadmedida.idunidadmedida)
        : product.idunidadmedida
        ? String(product.idunidadmedida)
        : '',
      idpresentacion: product.presentacion?.idpresentacion
        ? String(product.presentacion.idpresentacion)
        : product.idpresentacion
        ? String(product.idpresentacion)
        : '',
      idlaboratorio: product.laboratorio?.idlaboratorio
        ? String(product.laboratorio.idlaboratorio)
        : product.idlaboratorio
        ? String(product.idlaboratorio)
        : '',
      composicion: product.composicion?.trim().toUpperCase() || '',
      precioventa: String(product.precioventa ?? 0),
      precioblister: String(product.precioblister ?? 0),
      preciocaja: String(product.preciocaja ?? 0),
      stock: String(product.stock ?? 0),
    });
    setView('create');
  };

  // ─── Guardar éxito → volver al listado ────────────────────────────────────
  const handleFormSuccess = async () => {
    goToList();
    await refreshAll(token);
  };

  // ─── Sin sesión → mostrar pantalla de auth ────────────────────────────────
  if (!token) return <AuthPage />;

  return (
    <AppLayout
      view={view}
      isEditing={!!editingProduct}
      sessionUser={sessionUser}
      onGoList={goToList}
      onGoCreate={handleStartCreate}
      onLogout={logout}
    >
      {view === 'list' ? (
        <ProductListPage
          token={token}
          products={products}
          loading={loading}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          onEdit={handleEditProduct}
          onDelete={deleteProduct}
          onBarcodeResult={(text) => setSearchTerm(text)}
        />
      ) : (
        <ProductFormPage
          key={editingProduct ? `edit-${editingProduct.idproducto}` : 'create'}
          token={token}
          editingProduct={editingProduct}
          initialFormData={formData}
          catalogos={catalogos}
          catalogosLoading={catalogosLoading}
          catalogosError={catalogosError}
          onRetryCatalogos={() => fetchCatalogos(token)}
          onSuccess={handleFormSuccess}
          onCancel={goToList}
        />
      )}
    </AppLayout>
  );
}

export default App;