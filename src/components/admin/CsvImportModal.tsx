"use client";

import { useState } from "react";
import Papa from "papaparse";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { BulkImportRow } from "@/lib/data/repo";

export function CsvImportModal({ onImported, onClose }: { onImported: () => void; onClose: () => void }) {
  const [rows, setRows] = useState<BulkImportRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);

  function handleFile(file: File) {
    setFileName(file.name);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsed: BulkImportRow[] = result.data
          .map((row) => ({
            name: row.name?.trim() ?? row.nome?.trim() ?? "",
            description: row.description ?? row.descricao ?? "",
            price: Number(row.price ?? row.preco ?? row["preço"]),
            category: row.category ?? row.categoria,
            barcode: row.barcode ?? row.codigo_barras,
            sku: row.sku,
            stock: row.stock ?? row.estoque ? Number(row.stock ?? row.estoque) : undefined,
          }))
          .filter((r) => r.name && !Number.isNaN(r.price));
        setRows(parsed);
        if (parsed.length === 0) {
          toast.error("Nenhuma linha válida encontrada. Confira as colunas do arquivo.");
        }
      },
      error: () => toast.error("Não foi possível ler o arquivo CSV."),
    });
  }

  async function handleImport() {
    setImporting(true);
    try {
      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Falha ao importar produtos.");
        return;
      }
      toast.success(`${data.created} produtos importados!`);
      onImported();
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8">
      <Card className="w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Importar produtos (CSV)</h2>
          <button onClick={onClose} aria-label="Fechar">
            <X size={22} />
          </button>
        </div>

        <p className="mb-3 text-sm text-slate-500">
          O arquivo deve ter colunas: <code>name, description, price, category, barcode, sku, stock</code>{" "}
          (aceita também nomes em português: nome, descricao, preco, categoria).
        </p>

        <input
          type="file"
          accept=".csv"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="w-full rounded-xl border-2 border-dashed border-slate-300 p-4 text-slate-600"
        />

        {fileName && (
          <p className="mt-2 text-sm text-slate-500">
            {fileName} · {rows.length} produto(s) prontos para importar
          </p>
        )}

        {rows.length > 0 && (
          <div className="mt-3 max-h-52 space-y-1 overflow-y-auto rounded-lg bg-slate-50 p-3 text-sm">
            {rows.slice(0, 20).map((r, idx) => (
              <div key={idx} className="flex justify-between">
                <span>{r.name}</span>
                <span>R$ {r.price?.toFixed(2)}</span>
              </div>
            ))}
            {rows.length > 20 && <p className="text-slate-400">...e mais {rows.length - 20} itens</p>}
          </div>
        )}

        <Button
          className="mt-4 w-full"
          disabled={rows.length === 0 || importing}
          onClick={handleImport}
        >
          {importing ? "Importando..." : `Importar ${rows.length || ""} produtos`}
        </Button>
      </Card>
    </div>
  );
}
