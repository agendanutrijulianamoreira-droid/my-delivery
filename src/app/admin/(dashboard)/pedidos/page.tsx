"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatBRL, formatDateTime, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const FILTERS: { id: OrderStatus | "todos"; label: string }[] = [
  { id: "aguardando_pagamento", label: "Novos" },
  { id: "recebido", label: "Recebidos" },
  { id: "preparando", label: "Preparando" },
  { id: "saiu_para_entrega", label: "Saiu p/ entrega" },
  { id: "entregue", label: "Entregues" },
  { id: "cancelado", label: "Cancelados" },
  { id: "todos", label: "Todos" },
];

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "todos">("aguardando_pagamento");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data.orders);
    }
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(
    () => (filter === "todos" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  );

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Pedidos</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filter === f.id ? "bg-rose-600 text-white" : "bg-white text-slate-600 border border-slate-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-slate-500">Nenhum pedido nesta categoria.</Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <Link key={order.id} href={`/admin/pedidos/${order.id}`}>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-slate-50">
                <div>
                  <p className="font-semibold text-slate-900">
                    {order.code} · {order.customer.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatDateTime(order.createdAt)} · {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">{formatBRL(order.total)}</span>
                  <Badge tone={order.status === "cancelado" ? "danger" : "info"}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
