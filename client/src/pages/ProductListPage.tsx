import React from 'react';
import { Package, Pencil, Trash2 } from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { SearchableSelect } from '../components/SearchableSelect';
import { useProducts } from '../hooks/useProducts';
import { getProductImageUrl } from '../utils/productUtils';
import type { Producto } from '../types';

interface ProductListPageProps {
  token: string | null;
  onEdit: (product: Producto) => void;
  onDelete: (id: number) => void;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  searchMode: 'nombre' | 'codbarra';
  setSearchMode: (v: 'nombre' | 'codbarra') => void;
  products: Producto[];
  loading: boolean;
  onBarcodeResult: (text: string) => void;
}

const ProductListPage: React.FC<ProductListPageProps> = ({
  onEdit,
  onDelete,
  searchTerm,
  setSearchTerm,
  searchMode,
  setSearchMode,
  products,
  loading,
  onBarcodeResult,
}) => {
  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
  };

  return (
    <>
      {/* ── Barra de búsqueda ── */}
      <form className="search-bar" onSubmit={handleSearch}>
        <label htmlFor="product-search">Buscar producto</label>
        <div className="search-controls">
          <select
            aria-label="Criterio de búsqueda"
            value={searchMode}
            onChange={(e) => setSearchMode(e.target.value as 'nombre' | 'codbarra')}
          >
            <option value="nombre">Nombre</option>
            <option value="codbarra">Código de barras</option>
          </select>

          {searchMode === 'codbarra' ? (
            <div className="barcode-input-wrapper" style={{ flex: 1 }}>
              <input
                id="product-search"
                type="search"
                className="form-control"
                placeholder="Ingrese código de barras..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <BarcodeScannerModal onResult={onBarcodeResult} />
            </div>
          ) : (
            <input
              id="product-search"
              type="search"
              className="form-control"
              placeholder="Buscar por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
          )}

          <button type="submit" className="btn search-button">
            Buscar
          </button>
        </div>
      </form>

      {/* ── Lista de productos ── */}
      <div className="product-list">
        {loading ? (
          <p>Cargando...</p>
        ) : products.length === 0 ? (
          <p className="empty-state">
            {searchTerm ? 'No se encontraron productos.' : 'No hay productos registrados.'}
          </p>
        ) : (
          products.map((p) => (
            <div key={p.idproducto} className="card product-card">
              <div className="product-image">
                {p.imagen_path ? (
                  <img src={getProductImageUrl(p.imagen_path)} alt={p.nombre} />
                ) : (
                  <Package size={36} />
                )}
              </div>
              <div className="product-details">
                <h3>{p.nombre}</h3>
                <p>{p.nombrelaboratorio || p.laboratorio?.nombrelaboratorio || 'Sin laboratorio'}</p>
                <div className="product-meta">
                  <span className="product-price">S/ {Number(p.precioventa || 0).toFixed(2)}</span>
                  <span className="stock">Stock: {p.stock}</span>
                </div>
              </div>
              <div className="product-actions" style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onEdit(p)}
                  title="Editar producto"
                  style={{ color: 'var(--primary)' }}
                >
                  <Pencil size={18} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onDelete(p.idproducto)}
                  title="Eliminar producto"
                  style={{ color: '#dc2626' }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default ProductListPage;
