import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { setStoreOpen } from "@/lib/data/repo";

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const store = setStoreOpen(session.storeId, Boolean(body?.isOpen));
  return NextResponse.json({ store });
}
