import { notFound } from "next/navigation";
import { StoreHeader } from "@/components/customer/StoreHeader";
import { Storefront } from "@/components/customer/Storefront";
import { getStoreBySlug, listProducts } from "@/lib/data/repo";

export const dynamic = "force-dynamic";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = getStoreBySlug(slug);
  if (!store) notFound();

  const products = listProducts(store.id, { onlyActive: true });

  return (
    <main className="flex flex-1 flex-col bg-slate-50">
      <StoreHeader store={store} />
      <Storefront slug={slug} products={products} />
    </main>
  );
}
