import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { setOrderDeliveryType } from "@/lib/data/repo";
import type { DeliveryType } from "@/lib/types";

const VALID: DeliveryType[] = ["proprio", "uber", "ifood", "retirada"];

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const deliveryType = body?.deliveryType as DeliveryType;
  if (!VALID.includes(deliveryType)) {
    return NextResponse.json({ error: "Tipo de entrega inválido." }, { status: 400 });
  }

  const order = setOrderDeliveryType(session.storeId, id, deliveryType);
  if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  return NextResponse.json({ order });
}
