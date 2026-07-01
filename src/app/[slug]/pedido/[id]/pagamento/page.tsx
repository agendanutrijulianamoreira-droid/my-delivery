"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, QrCode } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatBRL } from "@/lib/format";
import type { ChargeResult } from "@/lib/integrations/payment";
import type { Order } from "@/lib/types";

export default function PagamentoPage() {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [charge, setCharge] = useState<ChargeResult | null>(null);
  const autoApproveTriggered = useRef(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(`charge-${id}`);
    if (raw) setCharge(JSON.parse(raw));
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const res = await fetch(`/api/orders/${id}`);
      if (!res.ok || cancelled) return;
      const data = await res.json();
      setOrder(data.order);
      if (data.order.paymentStatus === "aprovado") {
        router.replace(`/${slug}/pedido/${id}`);
      }
    }

    poll();
    const interval = setInterval(poll, 2500);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [id, slug, router]);

  useEffect(() => {
    if (autoApproveTriggered.current) return;
    autoApproveTriggered.current = true;
    const timeout = setTimeout(async () => {
      await fetch(`/api/orders/${id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "aprovar" }),
      });
    }, 6000);
    return () => clearTimeout(timeout);
  }, [id]);

  async function simulateNow() {
    await fetch(`/api/orders/${id}/payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "aprovar" }),
    });
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-rose-500" size={32} />
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center px-4 py-10 text-center">
      <Card className="w-full p-8">
        <QrCode className="mx-auto mb-4 text-rose-600" size={48} />
        <h1 className="text-xl font-bold text-slate-900">Pedido {order.code}</h1>
        <p className="mt-2 text-3xl font-extrabold text-slate-900">{formatBRL(order.total)}</p>

        {charge?.qrCodeText && (
          <div className="mt-4 break-all rounded-lg bg-slate-100 p-3 font-mono text-xs text-slate-600">
            {charge.qrCodeText}
          </div>
        )}

        <p className="mt-4 text-slate-500">
          {charge?.instructions ?? "Aguardando confirmação do pagamento..."}
        </p>

        <div className="mt-6 flex items-center justify-center gap-2 text-rose-600">
          <Loader2 className="animate-spin" size={20} />
          <span>Aguardando confirmação do banco...</span>
        </div>

        <Button variant="secondary" className="mt-6 w-full" onClick={simulateNow}>
          Já paguei / simular aprovação
        </Button>
      </Card>
    </main>
  );
}
