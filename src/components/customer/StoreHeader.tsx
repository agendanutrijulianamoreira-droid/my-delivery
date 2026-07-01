import { Badge } from "@/components/ui/Badge";
import type { StoreConfig } from "@/lib/types";

export function StoreHeader({ store }: { store: StoreConfig }) {
  return (
    <div className="bg-gradient-to-br from-rose-600 to-rose-500 text-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{store.name}</h1>
            <p className="mt-1 max-w-xl text-rose-50">{store.description}</p>
          </div>
          <Badge tone={store.isOpen ? "success" : "danger"} className="shrink-0 text-base">
            {store.isOpen ? "Loja aberta" : "Loja fechada"}
          </Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-rose-50">
          <span>{store.address}, {store.city}</span>
          <span>{store.openingHours}</span>
          <span>{store.phone}</span>
        </div>
      </div>
    </div>
  );
}
