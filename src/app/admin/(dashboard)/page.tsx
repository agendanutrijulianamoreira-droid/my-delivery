"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Power } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatBRL } from "@/lib/format";
import type { Order, Store } from "@/lib/types";

export default function AdminDashboardPage() {
  const [store, setStore] = useState<Store | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadAll() {
    const [storeRes, ordersRes] = await Promise.all([
      fetch("/api/store"),
      fetch("/api/orders?activeOnly=true"),
    ]);
    setStore((await storeRes.json()).store);
    setOrders((await ordersRes.json()).orders);
  }

  useEffect(() => {
    loadAll();
    const interval = setInterval(loadAll, 5000);
    return () => clearInterval(interval);
  }, []);

  async function toggleStore() {
    if (!store) return;
    setLoading(true);
    try {
      const res = await fetch("/api/store/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOpen: !store.isOpen }),
      });
      const data = await res.json();
      setStore(data.store);
      toast.success(data.store.isOpen ? "Loja aberta!" : "Loja fechada.");
    } finally {
      setLoading(false);
    }
  }

  if (!store) return null;

  const aguardando = orders.filter(
    (o) =>
      o.status === "aguardando_pagamento" &&
      (o.paymentStatus === "aprovado" || o.paymentMethod === "dinheiro")
  ).length;
  const preparando = orders.filter((o) => o.status === "preparando").length;
  const saiu = orders.filter((o) => o.status === "saiu_para_entrega").length;
  const faturamentoAtivo = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{store.name}</h1>
          <p className="text-slate-500">
            {store.isOpen ? "Sua loja está aberta e recebendo pedidos." : "Sua loja está fechada."}
          </p>
          <Link href={`/${store.slug}`} target="_blank" className="text-sm text-rose-600 hover:underline">
            Ver minha loja: /{store.slug}
          </Link>
        </div>
        <Button
          size="lg"
          variant={store.isOpen ? "danger" : "success"}
          disabled={loading}
          onClick={toggleStore}
          className="w-full sm:w-auto"
        >
          <Power size={22} />
          {store.isOpen ? "Fechar loja" : "Abrir loja"}
        </Button>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Novos pedidos" value={aguardando} />
        <StatCard label="Preparando" value={preparando} />
        <StatCard label="Saiu p/ entrega" value={saiu} />
        <StatCard label="Em aberto (R$)" value={formatBRL(faturamentoAtivo)} />
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Pedidos recentes</h2>
          <Link href="/admin/pedidos" className="text-rose-600 hover:underline">
            Ver todos
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-slate-500">Nenhum pedido em andamento no momento.</p>
        ) : (
          <div className="space-y-2">
            {orders.slice(0, 6).map((order) => (
              <Link
                key={order.id}
                href={`/admin/pedidos/${order.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
              >
                <span className="font-medium text-slate-800">
                  {order.code} · {order.customer.name}
                </span>
                <span className="text-slate-500">{formatBRL(order.total)}</span>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4 text-center">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </Card>
  );
}
