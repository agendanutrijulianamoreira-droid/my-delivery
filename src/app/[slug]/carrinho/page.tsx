"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatBRL } from "@/lib/format";
import { useCart } from "@/lib/hooks/useCart";
import { useCustomerSession } from "@/lib/hooks/useCustomerSession";

export default function CarrinhoPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const incrementLine = useCart((s) => s.incrementLine);
  const decrementLine = useCart((s) => s.decrementLine);
  const removeLine = useCart((s) => s.removeLine);
  const subtotal = useCart((s) => s.subtotal());
  const customer = useCustomerSession((s) => s.customer);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  if (!hydrated) return null;

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Sua sacola</h1>

      {lines.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="mb-4 text-lg text-slate-500">Sua sacola está vazia.</p>
          <Link href={`/${slug}`}>
            <Button>Ver cardápio</Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {lines.map((line) => (
              <Card key={line.productId} className="flex items-center gap-4 p-4">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{line.name}</p>
                  <p className="text-slate-500">{formatBRL(line.unitPrice)} cada</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    aria-label="Diminuir quantidade"
                    onClick={() => decrementLine(line.productId)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-300 text-slate-700 hover:bg-slate-100"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-6 text-center text-lg font-semibold">{line.quantity}</span>
                  <button
                    aria-label="Aumentar quantidade"
                    onClick={() => incrementLine(line.productId)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-300 text-slate-700 hover:bg-slate-100"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <p className="w-24 text-right font-bold text-slate-900">
                  {formatBRL(line.unitPrice * line.quantity)}
                </p>
                <button
                  aria-label="Remover item"
                  onClick={() => removeLine(line.productId)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 size={20} />
                </button>
              </Card>
            ))}
          </div>

          <Card className="mt-6 flex items-center justify-between p-4 text-lg">
            <span className="font-medium text-slate-600">Subtotal</span>
            <span className="font-bold text-slate-900">{formatBRL(subtotal)}</span>
          </Card>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${slug}`} className="sm:flex-1">
              <Button variant="secondary" className="w-full">
                Adicionar mais itens
              </Button>
            </Link>
            <Button
              className="sm:flex-1"
              onClick={() => router.push(customer ? `/${slug}/checkout` : `/${slug}`)}
            >
              Finalizar pedido
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
