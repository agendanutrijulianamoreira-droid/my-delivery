import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/data/repo";

// Escopo do admin logado (gestão de produtos). Para a vitrine pública, use
// GET /api/stores/[slug]/products.
export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const onlyActive = req.nextUrl.searchParams.get("onlyActive") === "true";
  return NextResponse.json({ products: listProducts(session.storeId, { onlyActive }) });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const price = Number(body?.price);

  if (!name || Number.isNaN(price) || price < 0) {
    return NextResponse.json({ error: "Nome e preço válido são obrigatórios." }, { status: 400 });
  }

  const product = createProduct(session.storeId, {
    name,
    description: typeof body?.description === "string" ? body.description : "",
    price,
    promoPrice:
      body?.promoPrice !== undefined && body?.promoPrice !== null && body?.promoPrice !== ""
        ? Number(body.promoPrice)
        : null,
    category: typeof body?.category === "string" && body.category.trim() ? body.category.trim() : "Geral",
    imageUrl: typeof body?.imageUrl === "string" ? body.imageUrl : "",
    barcode: typeof body?.barcode === "string" && body.barcode.trim() ? body.barcode.trim() : null,
    sku: typeof body?.sku === "string" && body.sku.trim() ? body.sku.trim() : null,
    active: body?.active !== undefined ? Boolean(body.active) : true,
    featured: Boolean(body?.featured),
    stock:
      body?.stock !== undefined && body?.stock !== null && body?.stock !== ""
        ? Number(body.stock)
        : null,
  });

  return NextResponse.json({ product }, { status: 201 });
}
