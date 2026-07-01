"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProductForm } from "@/components/admin/ProductForm";
import { CsvImportModal } from "@/components/admin/CsvImportModal";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProdutosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [showImport, setShowImport] = useState(false);

  async function load() {
    const res = await fetch("/api/products?onlyActive=false");
    const data = await res.json();
    setProducts(data.products);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(product: Product) {
    if (!confirm(`Remover "${product.name}"?`)) return;
    const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Produto removido.");
      load();
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Produtos</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowImport(true)}>
            <Upload size={20} /> Importar CSV
          </Button>
          <Button onClick={() => setEditing(null)}>
            <Plus size={20} /> Novo produto
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {products.map((product) => (
          <Card key={product.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-slate-900">{product.name}</p>
                {product.featured && <Badge tone="warning">Oferta</Badge>}
                {!product.active && <Badge tone="neutral">Inativo</Badge>}
              </div>
              <p className="text-sm text-slate-500">
                {product.category} {product.barcode ? `· ${product.barcode}` : ""}
              </p>
            </div>
            <span className="font-bold text-slate-900">
              {formatBRL(product.promoPrice ?? product.price)}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(product)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-slate-300 text-slate-600 hover:bg-slate-50"
                aria-label="Editar"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={() => handleDelete(product)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-slate-300 text-slate-600 hover:bg-red-50 hover:text-red-600"
                aria-label="Excluir"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </Card>
        ))}
        {products.length === 0 && (
          <Card className="p-8 text-center text-slate-500">Nenhum produto cadastrado ainda.</Card>
        )}
      </div>

      {editing !== undefined && (
        <ProductForm
          product={editing}
          onSaved={() => {
            setEditing(undefined);
            load();
          }}
          onClose={() => setEditing(undefined)}
        />
      )}

      {showImport && (
        <CsvImportModal
          onImported={() => {
            setShowImport(false);
            load();
          }}
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  );
}
