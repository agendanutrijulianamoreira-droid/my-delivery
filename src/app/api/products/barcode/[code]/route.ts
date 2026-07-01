import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { findProductByBarcode } from "@/lib/data/repo";

interface Params {
  params: Promise<{ code: string }>;
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { code } = await params;
  const product = findProductByBarcode(session.storeId, decodeURIComponent(code));
  return NextResponse.json({ product: product ?? null });
}
