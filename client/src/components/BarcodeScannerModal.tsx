import React from 'react';
import { Camera, ScanBarcode, X } from 'lucide-react';
import { useBarcodeScanner } from '../hooks/useBarcodeScanner';

interface BarcodeScannerModalProps {
  onResult: (text: string) => void;
  triggerClassName?: string;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  onResult,
  triggerClassName = 'barcode-scan-btn',
}) => {
  const { showScanner, scannerError, openScanner, closeScanner, handleFileScan } =
    useBarcodeScanner((text) => {
      onResult(text);
      closeScanner();
    });

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={openScanner}
        title="Escanear código de barras con la cámara"
      >
        <ScanBarcode size={20} />
      </button>

      {showScanner && (
        <div className="scanner-modal-backdrop" onClick={closeScanner}>
          <div className="scanner-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="scanner-modal-header">
              <h3>
                <ScanBarcode size={20} />
                Escanear Código de Barras
              </h3>
              <button
                type="button"
                className="icon-button"
                onClick={closeScanner}
                title="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="scanner-modal-body">
              <div className="scanner-viewport-wrapper">
                <div id="barcode-scanner-viewport" />
              </div>
              <p className="scanner-instruction">
                Sitúa el código de barras frente a la cámara o toma una foto del código.
              </p>

              <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'center' }}>
                <label
                  className="btn btn-secondary"
                  style={{
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    margin: 0,
                    minHeight: '38px',
                    padding: '6px 14px',
                    fontSize: '13px',
                  }}
                >
                  <Camera size={18} />
                  <span>Tomar foto o subir imagen</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileScan}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {scannerError && <div className="scanner-error">{scannerError}</div>}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
