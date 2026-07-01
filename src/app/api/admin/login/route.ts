import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDb } from "@/lib/data/db";
import { setAdminSessionCookie, signAdminSession } from "@/lib/auth";
import { getStoreById } from "@/lib/data/repo";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });
  }

  const admin = readDb().admins.find((a) => a.email.toLowerCase() === email);
  if (!admin || !bcrypt.compareSync(password, admin.passwordHash)) {
    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  }

  const token = signAdminSession({
    adminId: admin.id,
    storeId: admin.storeId,
    email: admin.email,
    name: admin.name,
  });
  await setAdminSessionCookie(token);

  const store = getStoreById(admin.storeId);
  return NextResponse.json({ name: admin.name, email: admin.email, storeSlug: store?.slug ?? null });
}
