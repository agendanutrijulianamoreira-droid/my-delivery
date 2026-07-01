import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteProduct, updateProduct } from "@/lib/data/repo";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  for (const key of [
    "name",
    "description",
    "category",
    "imageUrl",
    "barcode",
    "sku",
    "active",
    "featured",
  ] as const) {
    if (key in body) patch[key] = body[key];
  }
  if ("price" in body) patch.price = Number(body.price);
  if ("promoPrice" in body) {
    patch.promoPrice = body.promoPrice === null || body.promoPrice === "" ? null : Number(body.promoPrice);
  }
  if ("stock" in body) {
    patch.stock = body.stock === null || body.stock === "" ? null : Number(body.stock);
  }

  const product = updateProduct(session.storeId, id, patch);
  if (!product) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  return NextResponse.json({ product });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  const ok = deleteProduct(session.storeId, id);
  if (!ok) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
