"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  DELIVERY_TYPE_LABELS,
  formatBRL,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { formatAddress } from "@/lib/integrations/maps";
import type { Order, StoreConfig } from "@/lib/types";

export default function ImprimirVoucherPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [store, setStore] = useState<StoreConfig | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/orders/${id}`).then((r) => r.json()),
      fetch("/api/store").then((r) => r.json()),
    ]).then(([orderData, storeData]) => {
      setOrder(orderData.order);
      setStore(storeData.store);
    });
  }, [id]);

  useEffect(() => {
    if (order && store) {
      const timeout = setTimeout(() => window.print(), 400);
      return () => clearTimeout(timeout);
    }
  }, [order, store]);

  if (!order || !store) return null;

  return (
    <div className="mx-auto max-w-xs">
      <div className="mb-4 print:hidden">
        <Button className="w-full" onClick={() => window.print()}>
          <Printer size={20} /> Imprimir
        </Button>
      </div>

      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 font-mono text-sm text-slate-900 print:border-0">
        <div className="text-center">
          <p className="text-base font-bold">{store.name}</p>
          <p>{store.address}</p>
          <p>{store.city}</p>
          <p>{store.phone}</p>
        </div>
        <hr className="my-2 border-dashed border-slate-400" />
        <p>Pedido: {order.code}</p>
        <p>Data: {formatDateTime(order.createdAt)}</p>
        <hr className="my-2 border-dashed border-slate-400" />
        <p className="font-bold">Cliente</p>
        <p>{order.customer.name}</p>
        <p>{order.customer.phone}</p>
        <p>{formatAddress(order.customer.address)}</p>
        {order.customer.address.reference && <p>Ref: {order.customer.address.reference}</p>}
        <hr className="my-2 border-dashed border-slate-400" />
        <p className="font-bold">Itens</p>
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between">
            <span>{item.quantity}x {item.name}</span>
            <span>{formatBRL(item.subtotal)}</span>
          </div>
        ))}
        <hr className="my-2 border-dashed border-slate-400" />
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatBRL(order.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Entrega</span>
          <span>{formatBRL(order.deliveryFee)}</span>
        </div>
        <div className="flex justify-between text-base font-bold">
          <span>TOTAL</span>
          <span>{formatBRL(order.total)}</span>
        </div>
        <hr className="my-2 border-dashed border-slate-400" />
        <p className="font-bold">Comprovante de pagamento</p>
        <p>Forma: {PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
        <p>Status: {order.paymentStatus.toUpperCase()}</p>
        {order.paymentRef && <p>Ref: {order.paymentRef}</p>}
        {order.deliveryType && (
          <>
            <hr className="my-2 border-dashed border-slate-400" />
            <p>Entrega: {DELIVERY_TYPE_LABELS[order.deliveryType]}</p>
          </>
        )}
        <hr className="my-2 border-dashed border-slate-400" />
        <p className="text-center">Obrigado pela preferência!</p>
      </div>
    </div>
  );
}
