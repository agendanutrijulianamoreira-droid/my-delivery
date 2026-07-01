import { NextRequest, NextResponse } from "next/server";
import { createCustomer } from "@/lib/data/repo";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const address = body?.address ?? {};

  const street = typeof address?.street === "string" ? address.street.trim() : "";
  const number = typeof address?.number === "string" ? address.number.trim() : "";
  const neighborhood = typeof address?.neighborhood === "string" ? address.neighborhood.trim() : "";
  const city = typeof address?.city === "string" ? address.city.trim() : "";

  if (!name || !phone || !street || !number || !neighborhood || !city) {
    return NextResponse.json(
      { error: "Preencha nome, telefone e endereço completo (rua, número, bairro e cidade)." },
      { status: 400 }
    );
  }

  const customer = createCustomer({
    name,
    phone,
    address: {
      street,
      number,
      complement: typeof address?.complement === "string" ? address.complement.trim() : "",
      neighborhood,
      city,
      reference: typeof address?.reference === "string" ? address.reference.trim() : "",
    },
  });

  return NextResponse.json({ customer }, { status: 201 });
}
