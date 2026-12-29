import { useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface UseBarcodeScanner {
  showScanner: boolean;
  scannerError: string | null;
  openScanner: () => void;
  closeScanner: () => void;
  handleFileScan: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
}

export const useBarcodeScanner = (
  onResult: (decodedText: string) => void
): UseBarcodeScanner => {
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);

  useEffect(() => {
    if (!showScanner) {
      setScannerError(null);
      return;
    }

    let scanner: Html5Qrcode | null = null;
    let isMounted = true;

    const init = async () => {
      try {
        setScannerError(null);
        scanner = new Html5Qrcode('barcode-scanner-viewport');
        const config = { fps: 10, qrbox: { width: 250, height: 160 }, aspectRatio: 1.333333 };

        const onSuccess = (text: string) => {
          if (isMounted) onResult(text);
        };
        const onFail = () => { /* ignore frame failures */ };

        try {
          const cameras = await Html5Qrcode.getCameras();
          if (cameras && cameras.length > 0) {
            const back = cameras.find((c) =>
              ['back', 'trasera', 'posterior', 'environment'].some((kw) =>
                c.label.toLowerCase().includes(kw)
              )
            );
            await scanner.start(back ? back.id : cameras[0].id, config, onSuccess, onFail);
          } else {
            await scanner.start({ facingMode: 'environment' }, config, onSuccess, onFail);
          }
        } catch {
          await scanner.start({ facingMode: 'environment' }, config, onSuccess, onFail);
        }
      } catch (err) {
        console.error('Error al iniciar escáner:', err);
        if (isMounted) {
          setScannerError(
            'La cámara en vivo sobre HTTP requiere un entorno seguro o dar permisos. Usa la opción "Tomar foto".'
          );
        }
      }
    };

    const timer = setTimeout(init, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (scanner?.isScanning) {
        scanner.stop().catch((e) => console.error('Error al detener scanner:', e));
      }
    };
  }, [showScanner]);

  const handleFileScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setScannerError(null);
      const scanner = new Html5Qrcode('barcode-scanner-viewport');
      const text = await scanner.scanFile(file, true);
      onResult(text);
    } catch {
      setScannerError(
        'No se detectó un código claro en la foto. Intenta tomar la foto más cerca y enfocar bien.'
      );
    }
  };

  return {
    showScanner,
    scannerError,
    openScanner: () => setShowScanner(true),
    closeScanner: () => setShowScanner(false),
    handleFileScan,
  };
};
