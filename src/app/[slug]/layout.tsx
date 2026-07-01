"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useCart } from "@/lib/hooks/useCart";
import { useCustomerSession } from "@/lib/hooks/useCustomerSession";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const { slug } = useParams<{ slug: string }>();
  const setCartStoreSlug = useCart((s) => s.setStoreSlug);
  const setCustomerStoreSlug = useCustomerSession((s) => s.setStoreSlug);

  useEffect(() => {
    setCartStoreSlug(slug);
    setCustomerStoreSlug(slug);
  }, [slug, setCartStoreSlug, setCustomerStoreSlug]);

  return <>{children}</>;
}
