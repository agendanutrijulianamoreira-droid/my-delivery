"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function CadastrarLojaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Não foi possível criar sua loja.");
        return;
      }
      toast.success("Loja criada! Vamos configurar os detalhes.");
      router.push("/admin");
    } catch {
      toast.error("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <Card className="w-full max-w-md p-8">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Cadastre sua loja</h1>
        <p className="mb-6 text-slate-500">
          Leva menos de um minuto. Depois você configura o cardápio e os dados da loja.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            id="name"
            label="Nome do restaurante"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
          <Input
            id="slug"
            label="Endereço da sua loja (opcional)"
            placeholder="ex: meu-restaurante"
            hint="Se deixar em branco, geramos a partir do nome. Sua loja fica em /meu-restaurante"
            value={form.slug}
            onChange={(e) => update("slug", e.target.value)}
          />
          <Input
            id="adminName"
            label="Seu nome"
            required
            value={form.adminName}
            onChange={(e) => update("adminName", e.target.value)}
          />
          <Input
            id="adminEmail"
            type="email"
            label="Seu e-mail (login do painel)"
            required
            value={form.adminEmail}
            onChange={(e) => update("adminEmail", e.target.value)}
          />
          <Input
            id="adminPassword"
            type="password"
            label="Crie uma senha"
            required
            minLength={6}
            hint="Pelo menos 6 caracteres"
            value={form.adminPassword}
            onChange={(e) => update("adminPassword", e.target.value)}
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Criando loja..." : "Criar minha loja"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Já tem uma loja?{" "}
          <Link href="/admin/login" className="text-rose-600 hover:underline">
            Entrar no painel
          </Link>
        </p>
      </Card>
    </main>
  );
}
