import { StoreHeader } from "@/components/customer/StoreHeader";
import { Storefront } from "@/components/customer/Storefront";
import { getStore, listProducts } from "@/lib/data/repo";

export const dynamic = "force-dynamic";

export default function Home() {
  const store = getStore();
  const products = listProducts({ onlyActive: true });

  return (
    <main className="flex flex-1 flex-col bg-slate-50">
      <StoreHeader store={store} />
      <Storefront products={products} />
    </main>
  );
}
