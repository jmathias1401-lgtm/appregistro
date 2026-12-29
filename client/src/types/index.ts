// ─── Catálogos ────────────────────────────────────────────────────────────────
export interface Catalogo {
  id: number;
  nombre: string;
}

export interface Catalogos {
  unidades: Catalogo[];
  presentaciones: Catalogo[];
  laboratorios: Catalogo[];
}

// ─── Producto ─────────────────────────────────────────────────────────────────
export interface Producto {
  idproducto: number;
  nombre: string;
  codigoproducto: string;
  stock: number;
  precioventa: number;
  precioblister?: number;
  preciocaja?: number;
  vencimiento?: string;
  ubicacion?: string;
  composicion?: string;
  codbarra?: string;
  estado?: string;
  nombrelaboratorio?: string;
  idlaboratorio?: number;
  idpresentacion?: number;
  idunidadmedida?: number;
  laboratorio?: { idlaboratorio?: number; nombrelaboratorio?: string };
  presentacion?: { idpresentacion?: number; nombrepresentacion?: string; nombre?: string };
  unidadmedida?: { idunidadmedida?: number; nombreunidad?: string; nombre?: string };
  imagen_path: string | null;
}

// ─── Formulario de Producto ───────────────────────────────────────────────────
export interface ProductFormData {
  nombre: string;
  codbarra: string;
  vencimiento: string;
  ubicacion: string;
  idunidad: string;
  idpresentacion: string;
  idlaboratorio: string;
  composicion: string;
  precioventa: string;
  precioblister: string;
  preciocaja: string;
  stock: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginCreds {
  usuario: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
}

export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}
