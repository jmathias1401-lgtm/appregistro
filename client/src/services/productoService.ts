import { apiClient, API_URL, getAuthHeaders } from './api';
import type { Producto, Catalogo } from '../types';

// ─── Helpers de normalización ─────────────────────────────────────────────────
const normalizeList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  const obj = payload as Record<string, unknown>;
  const candidates = [obj.list, obj.data, obj.items, obj.productos, obj.result];
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  return [];
};

export const normalizeCatalog = (
  payload: unknown,
  idFields: string[],
  nameFields: string[]
): Catalogo[] => {
  return normalizeList(payload)
    .map((item) => {
      const obj = item as Record<string, unknown>;
      return {
        id: idFields
          .map((f) => obj?.[f])
          .find((v) => v !== undefined && v !== null) as number,
        nombre:
          (nameFields.map((f) => obj?.[f]).find((v) => v !== undefined && v !== null) as string) ??
          '',
      };
    })
    .filter((item) => item.id !== undefined && item.nombre !== '');
};

export const normalizeProductList = (payload: unknown): Producto[] =>
  normalizeList(payload) as Producto[];

// ─── Servicio de Productos ────────────────────────────────────────────────────
export const productoService = {
  async getAll(
    token: string | null,
    query: { search?: string; codbarra?: string } = {}
  ): Promise<Producto[]> {
    const headers = getAuthHeaders(token);
    const res = await apiClient.get(`${API_URL}/producto`, {
      params: { page: 1, xpage: 100, ...query },
      headers,
    });
    return normalizeProductList(res.data);
  },

  async save(
    token: string | null,
    data: FormData
  ): Promise<void> {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    await apiClient.post(`${API_URL}/producto`, data, {
      headers: { 'Content-Type': 'multipart/form-data', ...headers },
    });
  },

  async delete(token: string | null, id: number): Promise<void> {
    await apiClient.delete(`${API_URL}/producto/${id}`, {
      headers: getAuthHeaders(token),
    });
  },
};

// ─── Servicio de Catálogos ────────────────────────────────────────────────────
export const catalogoService = {
  async getAll(token: string | null) {
    const headers = getAuthHeaders(token);
    const [unidadesRes, presentacionesRes, laboratoriosRes] = await Promise.all([
      apiClient.get(`${API_URL}/unidadmedida`, { params: { page: 1, xpage: 1000 }, headers }),
      apiClient.get(`${API_URL}/presentacion`, { params: { page: 1, xpage: 1000 }, headers }),
      apiClient.get(`${API_URL}/laboratorio`, { params: { page: 1, xpage: 1000 }, headers }),
    ]);
    return {
      unidades: normalizeCatalog(unidadesRes.data, ['idunidadmedida', 'id'], ['nombreunidad', 'nombre']),
      presentaciones: normalizeCatalog(presentacionesRes.data, ['idpresentacion', 'id'], ['nombrepresentacion', 'nombre']),
      laboratorios: normalizeCatalog(laboratoriosRes.data, ['idlaboratorio', 'id'], ['nombrelaboratorio', 'nombre']),
    };
  },
};
