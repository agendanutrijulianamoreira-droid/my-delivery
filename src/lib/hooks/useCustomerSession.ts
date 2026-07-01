"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Customer } from "@/lib/types";

interface CustomerSessionState {
  customer: Customer | null;
  setCustomer: (customer: Customer) => void;
  clear: () => void;
}

export const useCustomerSession = create<CustomerSessionState>()(
  persist(
    (set) => ({
      customer: null,
      setCustomer: (customer) => set({ customer }),
      clear: () => set({ customer: null }),
    }),
    { name: "delivery-customer" }
  )
);
