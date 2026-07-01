"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/types";

export interface CartLine {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}

interface CartState {
  storeSlug: string | null;
  lines: CartLine[];
  setStoreSlug: (slug: string) => void;
  addProduct: (product: Product, quantity?: number) => void;
  incrementLine: (productId: string) => void;
  decrementLine: (productId: string) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  subtotal: () => number;
  totalItems: () => number;
}

// Um único carrinho por navegador, mas isolado por loja: ao entrar numa
// loja diferente da última visitada, o carrinho anterior é descartado.
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      storeSlug: null,
      lines: [],
      setStoreSlug: (slug) => {
        set((state) => (state.storeSlug === slug ? state : { storeSlug: slug, lines: [] }));
      },
      addProduct: (product, quantity = 1) => {
        set((state) => {
          const existing = state.lines.find((l) => l.productId === product.id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.productId === product.id ? { ...l, quantity: l.quantity + quantity } : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                productId: product.id,
                name: product.name,
                unitPrice: product.promoPrice ?? product.price,
                quantity,
                imageUrl: product.imageUrl,
              },
            ],
          };
        });
      },
      incrementLine: (productId) => {
        set((state) => ({
          lines: state.lines.map((l) =>
            l.productId === productId ? { ...l, quantity: l.quantity + 1 } : l
          ),
        }));
      },
      decrementLine: (productId) => {
        set((state) => ({
          lines: state.lines
            .map((l) => (l.productId === productId ? { ...l, quantity: l.quantity - 1 } : l))
            .filter((l) => l.quantity > 0),
        }));
      },
      removeLine: (productId) => {
        set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) }));
      },
      clear: () => set({ lines: [] }),
      subtotal: () => get().lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
      totalItems: () => get().lines.reduce((sum, l) => sum + l.quantity, 0),
    }),
    { name: "delivery-cart" }
  )
);
