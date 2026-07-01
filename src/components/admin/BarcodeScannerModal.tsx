"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const READER_ID = "barcode-reader";

export function BarcodeScannerModal({
  onDetected,
  onClose,
}: {
  onDetected: (code: string) => void;
  onClose: () => void;
}) {
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (cancelled) return;
      const scanner = new Html5Qrcode(READER_ID);
      scannerRef.current = scanner;
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 150 } },
          (decodedText) => {
            if (stoppedRef.current) return;
            stoppedRef.current = true;
            onDetected(decodedText);
            scanner.stop().catch(() => undefined);
          },
          () => undefined
        );
      } catch {
        // sem acesso à câmera — usuário pode digitar o código manualmente
      }
    }

    start();

    return () => {
      cancelled = true;
      if (scannerRef.current && !stoppedRef.current) {
        scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, [onDetected]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <Card className="w-full max-w-sm p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Escanear código de barras</h2>
          <button onClick={onClose} aria-label="Fechar">
            <X size={22} />
          </button>
        </div>
        <div id={READER_ID} className="overflow-hidden rounded-lg" />
        <p className="mt-3 text-sm text-slate-500">
          Aponte a câmera para o código de barras do produto.
        </p>
        <Button variant="secondary" className="mt-4 w-full" onClick={onClose}>
          Cancelar
        </Button>
      </Card>
    </div>
  );
}
