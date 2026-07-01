"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, MapPin, Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
import { buildTrackingUrl, getDeliveryOptions } from "@/lib/integrations/delivery";
import type { DeliveryType, Order, OrderStatus } from "@/lib/types";

export default function PedidoDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/orders/${id}`);
    if (!res.ok) {
      toast.error("Pedido não encontrado.");
      router.push("/admin/pedidos");
      return;
    }
    const data = await res.json();
    setOrder(data.order);
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(status: OrderStatus, extra?: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Não foi possível atualizar o pedido.");
        return;
      }
      setOrder(data.order);
      return data.order as Order;
    } finally {
      setBusy(false);
    }
  }

  async function setDeliveryType(deliveryType: DeliveryType) {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${id}/delivery-type`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryType }),
      });
      const data = await res.json();
      if (res.ok) setOrder(data.order);
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkReceived() {
    const updated = await updateStatus("recebido", {
      confirmCashPayment: order?.paymentMethod === "dinheiro",
    });
    if (updated) {
      toast.success("Pedido marcado como recebido!");
      window.open(`/admin/pedidos/${id}/imprimir`, "_blank");
    }
  }

  if (!order) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-rose-500" size={28} />
      </div>
    );
  }

  const canMarkReceived =
    order.status === "aguardando_pagamento" &&
    (order.paymentStatus === "aprovado" || order.paymentMethod === "dinheiro");
  const waitingOnlinePayment =
    order.status === "aguardando_pagamento" &&
    order.paymentStatus !== "aprovado" &&
    order.paymentMethod !== "dinheiro";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Pedido {order.code}</h1>
        <Badge tone={order.status === "cancelado" ? "danger" : "info"}>
          {ORDER_STATUS_LABELS[order.status]}
        </Badge>
      </div>

      <Card className="mb-4 p-5">
        <h2 className="mb-2 font-semibold text-slate-900">Cliente</h2>
        <p className="text-slate-600">{order.customer.name} · {order.customer.phone}</p>
        <p className="text-slate-600">{formatAddress(order.customer.address)}</p>
        {order.customer.address.reference && (
          <p className="text-slate-500">Referência: {order.customer.address.reference}</p>
        )}
        <a
          href={buildMapsSearchUrl(formatAddress(order.customer.address))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-rose-600 hover:underline"
        >
          <MapPin size={16} /> Ver no mapa
        </a>
      </Card>

      <Card className="mb-4 p-5">
        <h2 className="mb-2 font-semibold text-slate-900">Itens</h2>
        <div className="space-y-1 text-slate-600">
          {order.items.map((item) => (
            <div key={item.productId} className="flex justify-between">
              <span>{item.quantity}x {item.name}</span>
              <span>{formatBRL(item.subtotal)}</span>
            </div>
          ))}
        </div>
        {order.notes && <p className="mt-2 text-slate-500">Obs: {order.notes}</p>}
        <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
          <span>Total</span>
          <span>{formatBRL(order.total)}</span>
        </div>
      </Card>

      <Card className="mb-4 p-5">
        <h2 className="mb-2 font-semibold text-slate-900">Pagamento</h2>
        <p className="text-slate-600">
          {PAYMENT_METHOD_LABELS[order.paymentMethod]} ·{" "}
          <Badge tone={order.paymentStatus === "aprovado" ? "success" : "warning"}>
            {order.paymentStatus}
          </Badge>
        </p>
      </Card>

      {waitingOnlinePayment && (
        <Card className="mb-4 p-5 text-center text-amber-700">
          Aguardando confirmação do pagamento pelo cliente...
        </Card>
      )}

      {canMarkReceived && (
        <Button className="w-full" disabled={busy} onClick={handleMarkReceived}>
          Marcar como recebido
        </Button>
      )}

      {order.status === "recebido" && (
        <Card className="my-4 p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Tipo de entrega</h2>
          <div className="grid grid-cols-2 gap-2">
            {getDeliveryOptions(0).map((opt) => (
              <button
                key={opt.type}
                disabled={busy}
                onClick={() => setDeliveryType(opt.type)}
                className={`rounded-xl border-2 p-3 text-left text-sm ${
                  order.deliveryType === opt.type
                    ? "border-rose-500 bg-rose-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="block font-semibold text-slate-900">{opt.label}</span>
                <span className="text-slate-500">~{opt.etaMinutes} min</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={`/admin/pedidos/${id}/imprimir`}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:flex-1"
            >
              <Button variant="secondary" className="w-full">
                <Printer size={20} /> Imprimir voucher
              </Button>
            </a>
            <Button
              className="sm:flex-1"
              disabled={busy || !order.deliveryType}
              onClick={() => updateStatus("preparando")}
            >
              Iniciar preparo
            </Button>
          </div>
        </Card>
      )}

      {order.status === "preparando" && (
        <Button className="mt-4 w-full" disabled={busy} onClick={() => updateStatus("saiu_para_entrega")}>
          Saiu para entrega
        </Button>
      )}

      {order.status === "saiu_para_entrega" && (
        <div className="mt-4 flex flex-col gap-2">
          {order.deliveryType && order.deliveryType !== "proprio" && order.deliveryType !== "retirada" && (
            <a
              href={buildTrackingUrl(order.deliveryType, order.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center text-rose-600 hover:underline"
            >
              Ver rastreio ({DELIVERY_TYPE_LABELS[order.deliveryType]})
            </a>
          )}
          <Button className="w-full" disabled={busy} onClick={() => updateStatus("entregue")}>
            Marcar como entregue
          </Button>
        </div>
      )}

      {!["entregue", "cancelado"].includes(order.status) && (
        <button
          disabled={busy}
          onClick={() => {
            if (confirm("Tem certeza que deseja cancelar este pedido?")) updateStatus("cancelado");
          }}
          className="mt-4 w-full text-center text-red-600 hover:underline"
        >
          Cancelar pedido
        </button>
      )}

      <div className="mt-8 space-y-1 text-sm text-slate-500">
        {order.timeline.map((entry, idx) => (
          <div key={idx} className="flex justify-between">
            <span>{ORDER_STATUS_LABELS[entry.status]}</span>
            <span>{formatDateTime(entry.at)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
