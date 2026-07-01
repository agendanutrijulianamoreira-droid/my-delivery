import { NextRequest, NextResponse } from "next/server";
import { getStoreBySlug, listProducts } from "@/lib/data/repo";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = getStoreBySlug(slug);
  if (!store) return NextResponse.json({ error: "Loja não encontrada." }, { status: 404 });
  return NextResponse.json({ products: listProducts(store.id, { onlyActive: true }) });
}
