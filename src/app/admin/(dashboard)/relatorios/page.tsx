"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { DELIVERY_TYPE_LABELS, formatBRL, PAYMENT_METHOD_LABELS } from "@/lib/format";

interface Summary {
  totalRevenue: number;
  orderCount: number;
  averageTicket: number;
  byDay: { date: string; total: number }[];
  byPaymentMethod: { method: string; total: number }[];
  byDeliveryType: { type: string; count: number }[];
  topProducts: { name: string; qty: number; total: number }[];
}

const COLORS = ["#e11d48", "#f59e0b", "#0ea5e9", "#10b981", "#8b5cf6"];

export default function RelatoriosPage() {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    fetch("/api/reports/summary")
      .then((r) => r.json())
      .then(setSummary);
  }, []);

  if (!summary) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Relatórios financeiros</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{formatBRL(summary.totalRevenue)}</p>
          <p className="text-slate-500">Faturamento total</p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{summary.orderCount}</p>
          <p className="text-slate-500">Pedidos pagos</p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{formatBRL(summary.averageTicket)}</p>
          <p className="text-slate-500">Ticket médio</p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 font-semibold text-slate-900">Faturamento por dia</h2>
        {summary.byDay.length === 0 ? (
          <p className="text-slate-500">Sem dados ainda.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={summary.byDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: unknown) => formatBRL(Number(v))} />
              <Line type="monotone" dataKey="total" stroke="#e11d48" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Faturamento por forma de pagamento</h2>
          {summary.byPaymentMethod.length === 0 ? (
            <p className="text-slate-500">Sem dados ainda.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={summary.byPaymentMethod}
                  dataKey="total"
                  nameKey="method"
                  outerRadius={80}
                  label={(props: { name?: string }) =>
                    (props.name && PAYMENT_METHOD_LABELS[props.name]) ?? props.name ?? ""
                  }
                >
                  {summary.byPaymentMethod.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: unknown) => formatBRL(Number(v))} />
                <Legend formatter={(value: string) => PAYMENT_METHOD_LABELS[value] ?? value} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Pedidos por tipo de entrega</h2>
          {summary.byDeliveryType.length === 0 ? (
            <p className="text-slate-500">Sem dados ainda.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={summary.byDeliveryType}
                  dataKey="count"
                  nameKey="type"
                  outerRadius={80}
                  label={(props: { name?: string }) =>
                    (props.name && DELIVERY_TYPE_LABELS[props.name]) ?? props.name ?? ""
                  }
                >
                  {summary.byDeliveryType.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend formatter={(value: string) => DELIVERY_TYPE_LABELS[value] ?? value} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 font-semibold text-slate-900">Produtos mais vendidos</h2>
        {summary.topProducts.length === 0 ? (
          <p className="text-slate-500">Sem dados ainda.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={summary.topProducts} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: unknown) => formatBRL(Number(v))} />
              <Bar dataKey="total" fill="#e11d48" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
