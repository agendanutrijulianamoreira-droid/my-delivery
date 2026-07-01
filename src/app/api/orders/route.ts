import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createOrder, getCustomer, getStore, listOrders, listProducts } from "@/lib/data/repo";
import { activeGateway } from "@/lib/integrations/payment";
import type { OrderItem, PaymentMethod } from "@/lib/types";

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const activeOnly = req.nextUrl.searchParams.get("activeOnly") === "true";
  return NextResponse.json({ orders: listOrders({ activeOnly }) });
}

export async function POST(req: NextRequest) {
  const store = getStore();
  if (!store.isOpen) {
    return NextResponse.json({ error: "A loja está fechada no momento." }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const customerId = typeof body?.customerId === "string" ? body.customerId : "";
  const customer = customerId ? getCustomer(customerId) : undefined;
  if (!customer) {
    return NextResponse.json({ error: "Cliente inválido. Refaça o cadastro." }, { status: 400 });
  }

  const cartLines: { productId: string; quantity: number; notes?: string }[] = Array.isArray(
    body?.items
  )
    ? body.items
    : [];
  if (cartLines.length === 0) {
    return NextResponse.json({ error: "O carrinho está vazio." }, { status: 400 });
  }

  const products = listProducts({ onlyActive: true });
  const items: OrderItem[] = [];
  for (const line of cartLines) {
    const product = products.find((p) => p.id === line.productId);
    const quantity = Number(line.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return NextResponse.json({ error: "Item de carrinho inválido." }, { status: 400 });
    }
    const unitPrice = product.promoPrice ?? product.price;
    items.push({
      productId: product.id,
      name: product.name,
      unitPrice,
      quantity,
      subtotal: Number((unitPrice * quantity).toFixed(2)),
      notes: line.notes,
    });
  }

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  if (subtotal < store.minOrderValue) {
    return NextResponse.json(
      { error: `O pedido mínimo é de R$ ${store.minOrderValue.toFixed(2)}.` },
      { status: 400 }
    );
  }

  const paymentMethod: PaymentMethod = ["pix", "cartao", "dinheiro"].includes(body?.paymentMethod)
    ? body.paymentMethod
    : "pix";

  const order = createOrder({
    customer,
    items,
    deliveryFee: store.deliveryFee,
    paymentMethod,
    notes: typeof body?.notes === "string" ? body.notes : undefined,
  });

  const charge = await activeGateway.createCharge({
    orderId: order.id,
    amount: order.total,
    method: paymentMethod,
  });

  return NextResponse.json({ order, charge }, { status: 201 });
}
