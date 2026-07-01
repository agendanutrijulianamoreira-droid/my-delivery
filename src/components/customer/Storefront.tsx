"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { RegisterForm } from "@/components/customer/RegisterForm";
import { ProductCard } from "@/components/customer/ProductCard";
import { CartBar } from "@/components/customer/CartBar";
import { useCustomerSession } from "@/lib/hooks/useCustomerSession";
import type { Product } from "@/lib/types";

export function Storefront({ slug, products }: { slug: string; products: Product[] }) {
  const customer = useCustomerSession((s) => s.customer);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  const categories = Array.from(new Set(products.map((p) => p.category)));

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-28">
      {!hydrated ? null : !customer ? (
        <RegisterForm slug={slug} />
      ) : (
        <div className="mb-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
          <CheckCircle2 size={20} />
          <span>
            Olá, <strong>{customer.name.split(" ")[0]}</strong>! Endereço de entrega:{" "}
            {customer.address.street}, {customer.address.number}
          </span>
        </div>
      )}

      <div className="mt-8 space-y-8">
        {categories.map((category) => (
          <section key={category}>
            <h2 className="mb-3 text-xl font-bold text-slate-900">{category}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {products
                .filter((p) => p.category === category)
                .map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
            </div>
          </section>
        ))}
        {products.length === 0 && (
          <p className="text-center text-slate-500">Nenhum produto disponível no momento.</p>
        )}
      </div>

      <CartBar slug={slug} />
    </div>
  );
}
