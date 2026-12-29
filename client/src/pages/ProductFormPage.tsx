import React, { useState, useEffect, useMemo } from 'react';
import { Camera } from 'lucide-react';
import { SearchableSelect } from '../components/SearchableSelect';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { productoService } from '../services/productoService';
import { UPPERCASE_FIELDS } from '../utils/productUtils';
import type { Producto, ProductFormData, Catalogos, Catalogo } from '../types';

interface ProductFormPageProps {
  token: string | null;
  editingProduct: Producto | null;
  initialFormData: ProductFormData;
  catalogos: Catalogos;
  catalogosLoading?: boolean;
  catalogosError?: string | null;
  onRetryCatalogos?: () => void;
  onSuccess: () => void;
  onCancel: () => void;
}

const withFallbackOption = (
  options: Catalogo[],
  fallbackId?: number,
  fallbackNombre?: string
): Catalogo[] => {
  if (!fallbackId || options.some((o) => String(o.id) === String(fallbackId))) {
    return options;
  }
  return [{ id: fallbackId, nombre: fallbackNombre || `ID ${fallbackId}` }, ...options];
};

const ProductFormPage: React.FC<ProductFormPageProps> = ({
  token,
  editingProduct,
  initialFormData,
  catalogos,
  catalogosLoading = false,
  catalogosError = null,
  onRetryCatalogos,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [internalCode, setInternalCode] = useState(
    editingProduct?.codigoproducto || `NewFarma-${Date.now()}`
  );

  useEffect(() => {
    setFormData(initialFormData);
    setImage(null);
    setInternalCode(editingProduct?.codigoproducto || `NewFarma-${Date.now()}`);
  }, [initialFormData, editingProduct]);

  const unidadOptions = useMemo(
    () =>
      withFallbackOption(
        catalogos.unidades,
        editingProduct?.unidadmedida?.idunidadmedida ?? editingProduct?.idunidadmedida,
        editingProduct?.unidadmedida?.nombreunidad ?? editingProduct?.unidadmedida?.nombre
      ),
    [catalogos.unidades, editingProduct]
  );

  const presentacionOptions = useMemo(
    () =>
      withFallbackOption(
        catalogos.presentaciones,
        editingProduct?.presentacion?.idpresentacion ?? editingProduct?.idpresentacion,
        editingProduct?.presentacion?.nombrepresentacion ?? editingProduct?.presentacion?.nombre
      ),
    [catalogos.presentaciones, editingProduct]
  );

  const laboratorioOptions = useMemo(
    () =>
      withFallbackOption(
        catalogos.laboratorios,
        editingProduct?.laboratorio?.idlaboratorio ?? editingProduct?.idlaboratorio,
        editingProduct?.laboratorio?.nombrelaboratorio ?? editingProduct?.nombrelaboratorio
      ),
    [catalogos.laboratorios, editingProduct]
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const finalValue = UPPERCASE_FIELDS.includes(name) ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setImage(e.target.files[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const producto = {
      idproducto: editingProduct ? editingProduct.idproducto : null,
      codigoproducto: editingProduct ? editingProduct.codigoproducto : internalCode,
      nombre: (formData.nombre || '').trim().toUpperCase(),
      codbarra: (formData.codbarra || '').trim(),
      vencimiento: formData.vencimiento,
      ubicacion: (formData.ubicacion || '').trim().toUpperCase(),
      composicion: (formData.composicion || '').trim().toUpperCase(),
      precioventa: Number(formData.precioventa),
      precioblister: Number(formData.precioblister),
      preciocaja: Number(formData.preciocaja),
      stock: Number(formData.stock),
      estado: editingProduct?.estado || '1',
      imagen_path: image
        ? image.name
        : editingProduct
        ? editingProduct.imagen_path
        : null,
      unidadmedida: formData.idunidad
        ? { idunidadmedida: Number(formData.idunidad) }
        : null,
      presentacion: formData.idpresentacion
        ? { idpresentacion: Number(formData.idpresentacion) }
        : null,
      laboratorio: formData.idlaboratorio
        ? { idlaboratorio: Number(formData.idlaboratorio) }
        : null,
    };

    const data = new FormData();
    data.append('producto', new Blob([JSON.stringify(producto)], { type: 'application/json' }));
    if (image) data.append('imagen', image);

    try {
      await productoService.save(token, data);
      alert(editingProduct ? 'Producto actualizado con éxito' : 'Producto registrado con éxito');
      onSuccess();
    } catch {
      alert(editingProduct ? 'Error al actualizar producto' : 'Error al registrar producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="product-form">
      <div className="card form-card">

        {/* ── Nombre ── */}
        <div className="form-group">
          <label>Nombre del Producto</label>
          <input
            type="text"
            name="nombre"
            className="form-control"
            placeholder="Ej: PLUMÓN INDELEBLE..."
            required
            value={formData.nombre}
            onChange={handleInputChange}
            style={{ textTransform: 'uppercase' }}
          />
        </div>

        {/* ── Código barras / Código interno / Vencimiento ── */}
        <div className="field-grid field-grid-three">
          <div className="form-group">
            <label>Código de Barras</label>
            <div className="barcode-input-wrapper">
              <input
                type="text"
                name="codbarra"
                className="form-control"
                placeholder="Escanee o escriba el código"
                value={formData.codbarra}
                onChange={handleInputChange}
              />
              <BarcodeScannerModal
                onResult={(text) => setFormData((prev) => ({ ...prev, codbarra: text }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Código Interno</label>
            <input
              type="text"
              className="form-control readonly"
              value={internalCode}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>Fecha de Vencimiento</label>
            <input
              type="date"
              name="vencimiento"
              className="form-control"
              value={formData.vencimiento}
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* ── Alerta de catálogos ── */}
        {catalogosError && (
          <div className="scanner-error" style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span>{catalogosError}</span>
            {onRetryCatalogos && (
              <button type="button" className="btn btn-secondary" style={{ minHeight: '34px', minWidth: 'auto', padding: '4px 12px' }} onClick={onRetryCatalogos}>
                Reintentar
              </button>
            )}
          </div>
        )}

        {/* ── Ubicación / Unidad / Presentación / Marca ── */}
        <div className="field-grid field-grid-four">
          <div className="form-group">
            <label>Ubicación</label>
            <input
              type="text"
              name="ubicacion"
              className="form-control"
              placeholder="Ej: ALMACÉN A-1"
              value={formData.ubicacion}
              onChange={handleInputChange}
              style={{ textTransform: 'uppercase' }}
            />
          </div>
          <div className="form-group">
            <label>Unidad de Medida</label>
            <SearchableSelect
              options={unidadOptions}
              value={formData.idunidad}
              onChange={(val) => setFormData((prev) => ({ ...prev, idunidad: val }))}
              placeholder={catalogosLoading ? 'Cargando...' : 'Seleccionar...'}
              disabled={catalogosLoading}
            />
          </div>
          <div className="form-group">
            <label>Presentación</label>
            <SearchableSelect
              options={presentacionOptions}
              value={formData.idpresentacion}
              onChange={(val) => setFormData((prev) => ({ ...prev, idpresentacion: val }))}
              placeholder={catalogosLoading ? 'Cargando...' : 'Seleccionar...'}
              disabled={catalogosLoading}
            />
          </div>
          <div className="form-group">
            <label>Marca</label>
            <SearchableSelect
              options={laboratorioOptions}
              value={formData.idlaboratorio}
              onChange={(val) => setFormData((prev) => ({ ...prev, idlaboratorio: val }))}
              placeholder={catalogosLoading ? 'Cargando...' : 'Seleccionar...'}
              disabled={catalogosLoading}
            />
          </div>
        </div>

        {/* ── Composición ── */}
        <div className="form-group">
          <label>Composición / Descripción</label>
          <textarea
            name="composicion"
            className="form-control"
            rows={3}
            value={formData.composicion}
            onChange={handleInputChange}
          />
        </div>

        {/* ── Imagen ── */}
        <div className="form-group">
          <label>Imagen del Producto</label>
          <div className="upload-area">
            <input
              type="file"
              id="image-upload"
              onChange={handleImageChange}
              accept="image/*"
              capture="environment"
            />
            <label htmlFor="image-upload">
              <Camera size={30} />
              <span>
                {image
                  ? image.name
                  : editingProduct?.imagen_path
                  ? `Imagen actual: ${editingProduct.imagen_path} (Clic para cambiar)`
                  : 'Subir o tomar foto (opcional)'}
              </span>
            </label>
          </div>
        </div>

        {/* ── Precios / Stock ── */}
        <div className="price-grid">
          <div className="form-group">
            <label>P. Unidad</label>
            <div className="money-input">
              <span>S/</span>
              <input
                type="number"
                min="0"
                step="0.01"
                name="precioventa"
                className="form-control"
                value={formData.precioventa}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label>P. Docena</label>
            <div className="money-input">
              <span>S/</span>
              <input
                type="number"
                min="0"
                step="0.01"
                name="precioblister"
                className="form-control"
                value={formData.precioblister}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label>P. Ciento</label>
            <div className="money-input">
              <span>S/</span>
              <input
                type="number"
                min="0"
                step="0.01"
                name="preciocaja"
                className="form-control"
                value={formData.preciocaja}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Stock</label>
            <input
              type="number"
              min="0"
              name="stock"
              className="form-control"
              value={formData.stock}
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* ── Acciones ── */}
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Guardando...' : editingProduct ? 'Actualizar Producto' : 'Crear Producto'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ProductFormPage;
