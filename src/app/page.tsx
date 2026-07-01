import Link from "next/link";
import { Store, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-rose-600 to-rose-500 px-4 py-16 text-white">
      <div className="mx-auto max-w-lg text-center">
        <UtensilsCrossed size={48} className="mx-auto mb-4" />
        <h1 className="text-4xl font-extrabold tracking-tight">Delivery do Restaurante</h1>
        <p className="mt-3 text-lg text-rose-50">
          Sua própria loja de delivery online: cardápio, pedidos, pagamento e entrega — sem pagar
          comissão por pedido.
        </p>
      </div>

      <Card className="mt-10 w-full max-w-sm p-6 text-slate-900">
        <div className="flex flex-col gap-3">
          <Link href="/cadastrar-loja">
            <Button size="lg" className="w-full">
              <Store size={20} /> Cadastrar minha loja
            </Button>
          </Link>
          <Link href="/admin/login">
            <Button size="lg" variant="secondary" className="w-full">
              Já tenho uma loja — entrar
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
