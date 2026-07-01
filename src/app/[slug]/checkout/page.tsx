"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Banknote, CreditCard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { formatBRL } from "@/lib/format";
import { useCart } from "@/lib/hooks/useCart";
import { useCustomerSession } from "@/lib/hooks/useCustomerSession";
import type { PaymentMethod, Store } from "@/lib/types";

const METHODS: { id: PaymentMethod; label: string; icon: typeof QrCode; hint: string }[] = [
  { id: "pix", label: "Pix", icon: QrCode, hint: "Aprovação em poucos segundos" },
  { id: "cartao", label: "Cartão (crédito/débito)", icon: CreditCard, hint: "Pagamento online" },
  { id: "dinheiro", label: "Dinheiro na entrega", icon: Banknote, hint: "Pague ao receber" },
];

export default function CheckoutPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const subtotal = useCart((s) => s.subtotal());
  const clearCart = useCart((s) => s.clear);
  const customer = useCustomerSession((s) => s.customer);
  const [store, setStore] = useState<Store | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const orderConfirmedRef = useRef(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    fetch(`/api/stores/${slug}`)
      .then((r) => r.json())
      .then((d) => setStore(d.store));
  }, [slug]);

  useEffect(() => {
    if (!hydrated || orderConfirmedRef.current) return;
    if (!customer) router.replace(`/${slug}`);
    else if (lines.length === 0) router.replace(`/${slug}/carrinho`);
  }, [hydrated, customer, lines.length, router, slug]);

  const deliveryFee = store?.deliveryFee ?? 0;
  const total = useMemo(() => subtotal + deliveryFee, [subtotal, deliveryFee]);

  async function handleConfirm() {
    if (!customer) return;
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          customerId: customer.id,
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
          paymentMethod: method,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Não foi possível criar o pedido.");
        return;
      }
      sessionStorage.setItem(`charge-${data.order.id}`, JSON.stringify(data.charge));
      orderConfirmedRef.current = true;
      clearCart();
      if (method === "dinheiro") {
        router.push(`/${slug}/pedido/${data.order.id}`);
      } else {
        router.push(`/${slug}/pedido/${data.order.id}/pagamento`);
      }
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated || !customer || lines.length === 0) return null;

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Finalizar pedido</h1>

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Resumo</h2>
        <div className="space-y-1 text-slate-600">
          {lines.map((l) => (
            <div key={l.productId} className="flex justify-between">
              <span>
                {l.quantity}x {l.name}
              </span>
              <span>{formatBRL(l.unitPrice * l.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-slate-700">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatBRL(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Taxa de entrega</span>
            <span>{formatBRL(deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span>{formatBRL(total)}</span>
          </div>
        </div>
      </Card>

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Endereço de entrega</h2>
        <p className="text-slate-600">
          {customer.address.street}, {customer.address.number} - {customer.address.neighborhood},{" "}
          {customer.address.city}
        </p>
      </Card>

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-semibold text-slate-900">Forma de pagamento</h2>
        <div className="space-y-3">
          {METHODS.map(({ id, label, icon: Icon, hint }) => (
            <button
              key={id}
              onClick={() => setMethod(id)}
              className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition-colors ${
                method === id ? "border-rose-500 bg-rose-50" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="text-rose-600" size={26} />
              <span>
                <span className="block font-semibold text-slate-900">{label}</span>
                <span className="block text-sm text-slate-500">{hint}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-500">
          O pagamento é processado diretamente para a conta do restaurante.
        </p>
      </Card>

      <Card className="mb-6 p-5">
        <Textarea
          id="notes"
          label="Alguma observação para o pedido? (opcional)"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Card>

      <Button className="w-full" disabled={loading} onClick={handleConfirm}>
        {loading ? "Enviando pedido..." : `Confirmar pedido · ${formatBRL(total)}`}
      </Button>
    </main>
  );
}
