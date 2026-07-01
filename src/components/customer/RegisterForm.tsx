"use client";

import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useCustomerSession } from "@/lib/hooks/useCustomerSession";

export function RegisterForm({ slug }: { slug: string }) {
  const setCustomer = useCustomerSession((s) => s.setCustomer);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    reference: "",
  });

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: form.name,
          phone: form.phone,
          address: {
            street: form.street,
            number: form.number,
            complement: form.complement,
            neighborhood: form.neighborhood,
            city: form.city,
            reference: form.reference,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Não foi possível concluir o cadastro.");
        return;
      }
      setCustomer(data.customer);
      toast.success("Cadastro concluído! Agora é só escolher seus produtos.");
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6">
      <h2 className="mb-1 text-2xl font-bold text-slate-900">Complete seu cadastro</h2>
      <p className="mb-5 text-slate-500">
        É rápido e simples: só nome, telefone e endereço para receber seu pedido.
      </p>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="name"
          label="Nome completo"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="sm:col-span-2"
        />
        <Input
          id="phone"
          label="Telefone / WhatsApp"
          required
          inputMode="tel"
          placeholder="(11) 99999-9999"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="sm:col-span-2"
        />
        <Input
          id="street"
          label="Rua"
          required
          value={form.street}
          onChange={(e) => update("street", e.target.value)}
        />
        <Input
          id="number"
          label="Número"
          required
          value={form.number}
          onChange={(e) => update("number", e.target.value)}
        />
        <Input
          id="neighborhood"
          label="Bairro"
          required
          value={form.neighborhood}
          onChange={(e) => update("neighborhood", e.target.value)}
        />
        <Input
          id="city"
          label="Cidade"
          required
          value={form.city}
          onChange={(e) => update("city", e.target.value)}
        />
        <Input
          id="complement"
          label="Complemento (opcional)"
          value={form.complement}
          onChange={(e) => update("complement", e.target.value)}
        />
        <Input
          id="reference"
          label="Ponto de referência (opcional)"
          value={form.reference}
          onChange={(e) => update("reference", e.target.value)}
        />
        <Button type="submit" disabled={loading} className="sm:col-span-2">
          {loading ? "Salvando..." : "Concluir cadastro"}
        </Button>
      </form>
    </Card>
  );
}
