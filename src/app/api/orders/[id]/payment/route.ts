import { NextRequest, NextResponse } from "next/server";
import { getOrder, setOrderPayment } from "@/lib/data/repo";

interface Params {
  params: Promise<{ id: string }>;
}

// Simula a confirmação assíncrona de um gateway de pagamento (webhook).
// Em produção com um gateway real, este mesmo efeito (setOrderPayment)
// seria disparado pelo endpoint de webhook do provedor.
export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const action = body?.action === "recusar" ? "recusado" : "aprovado";

  const updated = setOrderPayment(id, action, order.paymentRef ?? `SIM-${id.slice(0, 8)}`);
  return NextResponse.json({ order: updated });
}
