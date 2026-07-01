"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Customer } from "@/lib/types";

interface CustomerSessionState {
  storeSlug: string | null;
  customer: Customer | null;
  setStoreSlug: (slug: string) => void;
  setCustomer: (customer: Customer) => void;
  clear: () => void;
}

// Cadastro do cliente também isolado por loja: cada restaurante tem seu
// próprio cadastro (endereço/telefone podem variar entre lojas visitadas).
export const useCustomerSession = create<CustomerSessionState>()(
  persist(
    (set) => ({
      storeSlug: null,
      customer: null,
      setStoreSlug: (slug) => {
        set((state) => (state.storeSlug === slug ? state : { storeSlug: slug, customer: null }));
      },
      setCustomer: (customer) => set({ customer }),
      clear: () => set({ customer: null }),
    }),
    { name: "delivery-customer" }
  )
);
