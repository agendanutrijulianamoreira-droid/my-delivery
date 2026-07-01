"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { useCart } from "@/lib/hooks/useCart";

export function CartBar({ slug }: { slug: string }) {
  const lines = useCart((s) => s.lines);
  const subtotal = useCart((s) => s.subtotal());
  const totalItems = useCart((s) => s.totalItems());

  if (lines.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] backdrop-blur">
      <Link
        href={`/${slug}/carrinho`}
        className="mx-auto flex max-w-3xl items-center justify-between rounded-xl bg-rose-600 px-5 py-4 text-white shadow-md"
      >
        <span className="flex items-center gap-2 text-lg font-semibold">
          <ShoppingBag size={22} />
          {totalItems} {totalItems === 1 ? "item" : "itens"}
        </span>
        <span className="text-lg font-bold">Ver sacola · {formatBRL(subtotal)}</span>
      </Link>
    </div>
  );
}
