"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  DELIVERY_TYPE_LABELS,
  formatBRL,
  formatDateTime,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { buildMapsSearchUrl, formatAddress } from "@/lib/integrations/maps";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: OrderStatus[] = ["recebido", "preparando", "saiu_para_entrega", "entregue"];

export default function PedidoPage() {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      const res = await fetch(`/api/orders/${id}`);
      if (!res.ok || cancelled) return;
      const data = await res.json();
      setOrder(data.order);
    }
    poll();
    const interval = setInterval(poll, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [id]);

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-rose-500" size={32} />
      </main>
    );
  }

  const currentStepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "cancelado";
  const waitingRestaurantConfirmation =
    order.status === "aguardando_pagamento" &&
    (order.paymentStatus === "aprovado" || order.paymentMethod === "dinheiro");
  const statusLabel = waitingRestaurantConfirmation
    ? "Pagamento confirmado, aguardando o restaurante"
    : ORDER_STATUS_LABELS[order.status];

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Pedido {order.code}</h1>
        <Badge tone={cancelled ? "danger" : "info"}>{statusLabel}</Badge>
      </div>

      {!cancelled && (
        <Card className="mb-6 p-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => (
              <div key={step} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                    idx <= currentStepIndex
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-300 text-slate-400"
                  }`}
                >
                  {idx <= currentStepIndex ? <CheckCircle2 size={20} /> : idx + 1}
                </div>
                <span className="text-center text-xs text-slate-600">
                  {ORDER_STATUS_LABELS[step]}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Itens do pedido</h2>
        <div className="space-y-1 text-slate-600">
          {order.items.map((item) => (
            <div key={item.productId} className="flex justify-between">
              <span>
                {item.quantity}x {item.name}
              </span>
              <span>{formatBRL(item.subtotal)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
          <span>Total</span>
          <span>{formatBRL(order.total)}</span>
        </div>
      </Card>

      <Card className="mb-6 p-5">
        <h2 className="mb-2 font-semibold text-slate-900">Entrega</h2>
        <p className="text-slate-600">
          {formatAddress(order.customer.address)}
        </p>
        <a
          href={buildMapsSearchUrl(formatAddress(order.customer.address))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-rose-600 hover:underline"
        >
          <MapPin size={16} /> Ver endereço no mapa
        </a>
        {order.deliveryType && (
          <p className="mt-2 text-slate-600">
            Tipo de entrega: <strong>{DELIVERY_TYPE_LABELS[order.deliveryType]}</strong>
          </p>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-2 font-semibold text-slate-900">Pagamento</h2>
        <p className="text-slate-600">
          {PAYMENT_METHOD_LABELS[order.paymentMethod]} ·{" "}
          <Badge tone={order.paymentStatus === "aprovado" ? "success" : "warning"}>
            {order.paymentStatus}
          </Badge>
        </p>
      </Card>

      <div className="mt-8 space-y-2 text-sm text-slate-500">
        {order.timeline.map((entry, idx) => (
          <div key={idx} className="flex justify-between">
            <span>{ORDER_STATUS_LABELS[entry.status]}</span>
            <span>{formatDateTime(entry.at)}</span>
          </div>
        ))}
      </div>

      <Link href={`/${slug}`} className="mt-8 block text-center text-rose-600 hover:underline">
        Voltar para o cardápio
      </Link>
    </main>
  );
}
