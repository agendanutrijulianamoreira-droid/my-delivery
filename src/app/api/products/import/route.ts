import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { bulkImportProducts, type BulkImportRow } from "@/lib/data/repo";

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const rows = Array.isArray(body?.rows) ? (body.rows as BulkImportRow[]) : [];

  const normalized: BulkImportRow[] = rows.map((r) => ({
    name: String(r.name ?? "").trim(),
    description: r.description ? String(r.description) : "",
    price: Number(r.price),
    category: r.category ? String(r.category) : undefined,
    barcode: r.barcode ? String(r.barcode) : undefined,
    sku: r.sku ? String(r.sku) : undefined,
    stock: r.stock !== undefined && r.stock !== null && `${r.stock}`.trim() !== "" ? Number(r.stock) : undefined,
  }));

  const result = bulkImportProducts(session.storeId, normalized);
  return NextResponse.json(result);
}
