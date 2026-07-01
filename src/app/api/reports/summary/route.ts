import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/data/repo";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const orders = listOrders(session.storeId).filter((o) => o.paymentStatus === "aprovado");

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const orderCount = orders.length;
  const averageTicket = orderCount > 0 ? totalRevenue / orderCount : 0;

  const byDayMap = new Map<string, number>();
  const byPaymentMap = new Map<string, number>();
  const byProductMap = new Map<string, { name: string; qty: number; total: number }>();
  const byDeliveryMap = new Map<string, number>();

  for (const order of orders) {
    const day = order.createdAt.slice(0, 10);
    byDayMap.set(day, (byDayMap.get(day) ?? 0) + order.total);

    byPaymentMap.set(order.paymentMethod, (byPaymentMap.get(order.paymentMethod) ?? 0) + order.total);

    const deliveryKey = order.deliveryType ?? "não definido";
    byDeliveryMap.set(deliveryKey, (byDeliveryMap.get(deliveryKey) ?? 0) + 1);

    for (const item of order.items) {
      const entry = byProductMap.get(item.name) ?? { name: item.name, qty: 0, total: 0 };
      entry.qty += item.quantity;
      entry.total += item.subtotal;
      byProductMap.set(item.name, entry);
    }
  }

  const byDay = [...byDayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date, total: Number(total.toFixed(2)) }));

  const byPaymentMethod = [...byPaymentMap.entries()].map(([method, total]) => ({
    method,
    total: Number(total.toFixed(2)),
  }));

  const byDeliveryType = [...byDeliveryMap.entries()].map(([type, count]) => ({ type, count }));

  const topProducts = [...byProductMap.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 8)
    .map((p) => ({ ...p, total: Number(p.total.toFixed(2)) }));

  return NextResponse.json({
    totalRevenue: Number(totalRevenue.toFixed(2)),
    orderCount,
    averageTicket: Number(averageTicket.toFixed(2)),
    byDay,
    byPaymentMethod,
    byDeliveryType,
    topProducts,
  });
}
