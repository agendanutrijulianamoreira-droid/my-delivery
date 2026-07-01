import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { readDb } from "@/lib/data/db";

const SESSION_COOKIE = "admin_session";
const SECRET = process.env.AUTH_SECRET || "dev-secret-troque-em-producao";

export interface AdminSession {
  adminId: string;
  storeId: string;
  email: string;
  name: string;
}

export function signAdminSession(session: AdminSession): string {
  return jwt.sign(session, SECRET, { expiresIn: "30d" });
}

export async function setAdminSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, SECRET) as AdminSession;
  } catch {
    return null;
  }
}

// Revalida contra o banco a cada chamada (não confia apenas no JWT) para
// que o storeId sempre reflita o estado atual do cadastro do admin.
export async function requireAdmin(): Promise<AdminSession | null> {
  const session = await getAdminSession();
  if (!session) return null;
  const admin = readDb().admins.find((a) => a.id === session.adminId);
  if (!admin) return null;
  return { adminId: admin.id, storeId: admin.storeId, email: admin.email, name: admin.name };
}
