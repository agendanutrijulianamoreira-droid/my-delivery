"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useBeep } from "@/lib/hooks/useBeep";
import type { Order } from "@/lib/types";

export function OrderNotifier() {
  const beep = useBeep();
  const seenIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/orders?activeOnly=true");
        if (!res.ok || cancelled) return;
        const data: { orders: Order[] } = await res.json();
        const newOrders = data.orders.filter(
          (o) =>
            o.status === "aguardando_pagamento" &&
            (o.paymentStatus === "aprovado" || o.paymentMethod === "dinheiro")
        );

        if (seenIds.current === null) {
          seenIds.current = new Set(newOrders.map((o) => o.id));
          return;
        }

        for (const order of newOrders) {
          if (!seenIds.current.has(order.id)) {
            seenIds.current.add(order.id);
            beep();
            toast.success(`Novo pedido ${order.code} recebido!`, { duration: 6000 });
            if (typeof Notification !== "undefined" && Notification.permission === "granted") {
              new Notification("Novo pedido recebido!", { body: `Pedido ${order.code}` });
            }
          }
        }
      } catch {
        // silencioso — tentará novamente no próximo ciclo
      }
    }

    poll();
    const interval = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [beep]);

  return null;
}
