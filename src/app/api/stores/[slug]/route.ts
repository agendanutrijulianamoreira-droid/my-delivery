import { NextRequest, NextResponse } from "next/server";
import { getStoreBySlug } from "@/lib/data/repo";
import type { Store } from "@/lib/types";

// Retorna apenas os campos seguros para exibir na vitrine pública —
// nunca a chave Pix ou o provedor de pagamento configurado.
function toPublicStore(store: Store) {
  const { pixKey: _pixKey, paymentGatewayProvider: _provider, ...publicFields } = store;
  return publicFields;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = getStoreBySlug(slug);
  if (!store) return NextResponse.json({ error: "Loja não encontrada." }, { status: 404 });
  return NextResponse.json({ store: toPublicStore(store) });
}
