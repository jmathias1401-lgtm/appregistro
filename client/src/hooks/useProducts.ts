import { useState, useEffect } from 'react';
import { productoService, catalogoService } from '../services/productoService';
import type { Producto, Catalogos } from '../types';

const EMPTY_CATALOGOS: Catalogos = { unidades: [], presentaciones: [], laboratorios: [] };

export const useProducts = (token: string | null, activeView: string) => {
  const [products, setProducts] = useState<Producto[]>([]);
  const [catalogos, setCatalogos] = useState<Catalogos>(EMPTY_CATALOGOS);
  const [catalogosLoading, setCatalogosLoading] = useState(false);
  const [catalogosError, setCatalogosError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState<'nombre' | 'codbarra'>('nombre');

  // Carga catálogos
  const fetchCatalogos = async (currentToken = token) => {
    if (!currentToken) return;
    setCatalogosLoading(true);
    setCatalogosError(null);
    try {
      const data = await catalogoService.getAll(currentToken);
      setCatalogos(data);
    } catch (err) {
      console.error('Error cargando catálogos', err);
      setCatalogosError('No se pudieron cargar las unidades, presentaciones y marcas.');
    } finally {
      setCatalogosLoading(false);
    }
  };

  // Carga productos
  const fetchProducts = async (
    currentToken = token,
    query: { search?: string; codbarra?: string } = {}
  ) => {
    setLoading(true);
    try {
      const data = await productoService.getAll(currentToken, query);
      setProducts(data);
    } catch (err) {
      console.error('Error cargando productos', err);
    } finally {
      setLoading(false);
    }
  };

  // Carga inicial cuando hay token (o limpieza al cerrar sesión)
  useEffect(() => {
    if (!token) {
      setCatalogos(EMPTY_CATALOGOS);
      setCatalogosError(null);
      setProducts([]);
      return;
    }
    fetchCatalogos(token);
    fetchProducts(token);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Carga catálogos cuando se abre el formulario y falta alguno
  useEffect(() => {
    if (activeView !== 'create' || !token) return;
    if (
      catalogos.unidades.length === 0 ||
      catalogos.presentaciones.length === 0 ||
      catalogos.laboratorios.length === 0
    ) {
      fetchCatalogos(token);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, token]);

  // Búsqueda con debounce
  useEffect(() => {
    if (!token || activeView !== 'list') return;
    const id = window.setTimeout(() => {
      const value = searchTerm.trim();
      fetchProducts(
        token,
        value ? (searchMode === 'codbarra' ? { codbarra: value } : { search: value }) : {}
      );
    }, 350);
    return () => window.clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, searchMode, token, activeView]);

  const deleteProduct = async (id: number) => {
    if (!confirm('¿Seguro que desea eliminar este producto?')) return;
    try {
      await productoService.delete(token, id);
      alert('Producto eliminado');
      fetchProducts(token);
    } catch {
      alert('Error al eliminar producto');
    }
  };

  const refreshAll = async (currentToken = token) => {
    await Promise.all([fetchProducts(currentToken), fetchCatalogos(currentToken)]);
  };

  return {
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
    fetchProducts,
    deleteProduct,
    refreshAll,
  };
};
