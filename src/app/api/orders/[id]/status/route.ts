import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getOrderForStore, setOrderPayment, updateOrderStatus } from "@/lib/data/repo";
import type { OrderStatus } from "@/lib/types";

const VALID: OrderStatus[] = [
  "aguardando_pagamento",
  "recebido",
  "preparando",
  "saiu_para_entrega",
  "entregue",
  "cancelado",
];

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { id } = await params;
  const existing = getOrderForStore(session.storeId, id);
  if (!existing) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const status = body?.status as OrderStatus;
  if (!VALID.includes(status)) {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  if (status === "recebido" && body?.confirmCashPayment) {
    setOrderPayment(id, "aprovado", `DINHEIRO-${id.slice(0, 8)}`);
  }

  const order = updateOrderStatus(session.storeId, id, status, body?.note);
  if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  return NextResponse.json({ order });
}
