"use client";

import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatBRL } from "@/lib/format";
import { useCart } from "@/lib/hooks/useCart";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const addProduct = useCart((s) => s.addProduct);
  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex h-36 items-center justify-center bg-slate-100 text-4xl">🍽️</div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight text-slate-900">{product.name}</h3>
          {product.featured && (
            <Badge tone="warning" className="shrink-0">
              Oferta
            </Badge>
          )}
        </div>
        {product.description && (
          <p className="text-sm text-slate-500 line-clamp-2">{product.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex flex-col">
            {hasPromo && (
              <span className="text-sm text-slate-400 line-through">{formatBRL(product.price)}</span>
            )}
            <span className="text-xl font-bold text-rose-600">
              {formatBRL(product.promoPrice ?? product.price)}
            </span>
          </div>
          <Button
            size="md"
            onClick={() => {
              addProduct(product);
              toast.success(`${product.name} adicionado à sacola`);
            }}
          >
            <Plus size={20} /> Adicionar
          </Button>
        </div>
      </div>
    </Card>
  );
}
