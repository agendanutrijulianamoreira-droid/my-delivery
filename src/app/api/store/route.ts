import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStore, updateStore } from "@/lib/data/repo";

export async function GET() {
  return NextResponse.json({ store: getStore() });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const allowed = [
    "name",
    "description",
    "logoUrl",
    "bannerUrl",
    "phone",
    "address",
    "city",
    "openingHours",
    "deliveryFee",
    "minOrderValue",
    "pixKey",
    "primaryColor",
  ] as const;

  const patch: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) patch[key] = body[key];
  }

  const store = updateStore(patch);
  return NextResponse.json({ store });
}
