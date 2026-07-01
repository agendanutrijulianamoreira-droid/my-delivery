"use client";

import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { Barcode, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { VoiceButton } from "@/components/admin/VoiceButton";
import { BarcodeScannerModal } from "@/components/admin/BarcodeScannerModal";
import type { Product } from "@/lib/types";

interface ProductFormProps {
  product?: Product | null;
  onSaved: () => void;
  onClose: () => void;
}

export function ProductForm({ product, onSaved, onClose }: ProductFormProps) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    promoPrice: product?.promoPrice?.toString() ?? "",
    category: product?.category ?? "",
    barcode: product?.barcode ?? "",
    sku: product?.sku ?? "",
    stock: product?.stock?.toString() ?? "",
    featured: product?.featured ?? false,
    active: product?.active ?? true,
  });
  const [showScanner, setShowScanner] = useState(false);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof typeof form>(field: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function checkBarcode(code: string) {
    if (!code) return;
    const res = await fetch(`/api/products/barcode/${encodeURIComponent(code)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.product && data.product.id !== product?.id) {
      toast.error(`Este código já pertence ao produto "${data.product.name}".`);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        promoPrice: form.promoPrice ? Number(form.promoPrice) : null,
        category: form.category || "Geral",
        barcode: form.barcode || null,
        sku: form.sku || null,
        stock: form.stock ? Number(form.stock) : null,
        featured: form.featured,
        active: form.active,
      };

      const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Não foi possível salvar o produto.");
        return;
      }
      toast.success(product ? "Produto atualizado!" : "Produto cadastrado!");
      onSaved();
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8">
      <Card className="w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {product ? "Editar produto" : "Novo produto"}
          </h2>
          <button onClick={onClose} aria-label="Fechar">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-end gap-2">
            <Input
              id="name"
              label="Nome do produto"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="flex-1"
            />
            <VoiceButton onResult={(text) => update("name", text)} />
          </div>

          <div className="flex items-end gap-2">
            <Textarea
              id="description"
              label="Descrição"
              rows={2}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="flex-1"
            />
            <VoiceButton onResult={(text) => update("description", text)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              label="Preço (R$)"
              required
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
            />
            <Input
              id="promoPrice"
              type="number"
              step="0.01"
              min="0"
              label="Preço promocional (opcional)"
              value={form.promoPrice}
              onChange={(e) => update("promoPrice", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="category"
              label="Categoria"
              placeholder="Ex: Pratos Feitos"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            />
            <Input
              id="stock"
              type="number"
              min="0"
              label="Estoque (opcional)"
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <Input
              id="barcode"
              label="Código de barras (opcional)"
              hint="Digite, use um leitor físico ou escaneie pela câmera"
              value={form.barcode}
              onChange={(e) => update("barcode", e.target.value)}
              onBlur={(e) => checkBarcode(e.target.value)}
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              title="Escanear com a câmera"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-300 text-slate-600 hover:bg-slate-50"
            >
              <Barcode size={20} />
            </button>
          </div>

          <Input
            id="sku"
            label="SKU / código interno (opcional)"
            value={form.sku}
            onChange={(e) => update("sku", e.target.value)}
          />

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => update("featured", e.target.checked)}
                className="h-5 w-5"
              />
              Destacar como oferta
            </label>
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => update("active", e.target.checked)}
                className="h-5 w-5"
              />
              Ativo no cardápio
            </label>
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Salvando..." : "Salvar produto"}
          </Button>
        </form>
      </Card>

      {showScanner && (
        <BarcodeScannerModal
          onDetected={(code) => {
            update("barcode", code);
            checkBarcode(code);
            setShowScanner(false);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
