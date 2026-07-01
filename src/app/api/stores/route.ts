import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/data/db";
import { createStoreWithAdmin, getStoreBySlug, slugify } from "@/lib/data/repo";
import { setAdminSessionCookie, signAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const adminName = typeof body?.adminName === "string" ? body.adminName.trim() : "";
  const adminEmail = typeof body?.adminEmail === "string" ? body.adminEmail.trim().toLowerCase() : "";
  const adminPassword = typeof body?.adminPassword === "string" ? body.adminPassword : "";
  const requestedSlug = typeof body?.slug === "string" && body.slug.trim() ? slugify(body.slug) : slugify(name);

  if (!name || !adminName || !adminEmail || !adminPassword) {
    return NextResponse.json(
      { error: "Preencha o nome da loja, seu nome, e-mail e senha." },
      { status: 400 }
    );
  }
  if (adminPassword.length < 6) {
    return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres." }, { status: 400 });
  }
  if (!requestedSlug) {
    return NextResponse.json({ error: "Não foi possível gerar um endereço para a loja a partir do nome informado." }, { status: 400 });
  }
  if (getStoreBySlug(requestedSlug)) {
    return NextResponse.json(
      { error: "Já existe uma loja com esse endereço. Escolha outro nome/endereço." },
      { status: 409 }
    );
  }
  const emailTaken = readDb().admins.some((a) => a.email.toLowerCase() === adminEmail);
  if (emailTaken) {
    return NextResponse.json({ error: "Já existe uma conta com esse e-mail." }, { status: 409 });
  }

  const { store, admin } = createStoreWithAdmin({
    name,
    slug: requestedSlug,
    adminName,
    adminEmail,
    adminPassword,
  });

  const token = signAdminSession({
    adminId: admin.id,
    storeId: store.id,
    email: admin.email,
    name: admin.name,
  });
  await setAdminSessionCookie(token);

  return NextResponse.json({ store }, { status: 201 });
}
