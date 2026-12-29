import { IMAGE_BASE_URL } from '../services/api';
import type { ProductFormData } from '../types';

/**
 * Construye la URL completa de la imagen de un producto.
 */
export const getProductImageUrl = (imageName: string): string => {
  const normalizedName = imageName.replace(/^[/\\]+/, '');
  return `${IMAGE_BASE_URL}/${encodeURIComponent(normalizedName)}`;
};

/**
 * Formatea una fecha de vencimiento al formato YYYY-MM-DD para el input[type=date].
 */
export const formatVencimiento = (vencimiento?: string): string => {
  if (!vencimiento) return '';
  if (vencimiento.includes('/')) {
    const parts = vencimiento.split('/');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  return vencimiento; // ya está en formato YYYY-MM-DD
};

/**
 * Genera una fecha de vencimiento por defecto (1 año a partir de hoy).
 */
export const defaultVencimiento = (): string => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};

/**
 * Crea un objeto ProductFormData vacío con valores por defecto.
 */
export const createEmptyFormData = (): ProductFormData => ({
  nombre: '',
  codbarra: '',
  vencimiento: defaultVencimiento(),
  ubicacion: '',
  idunidad: '',
  idpresentacion: '',
  idlaboratorio: '',
  composicion: '',
  precioventa: '0',
  precioblister: '0',
  preciocaja: '0',
  stock: '0',
});

/**
 * Campos de texto que deben guardarse en MAYÚSCULAS.
 */
export const UPPERCASE_FIELDS = ['nombre', 'ubicacion', 'composicion'];
