"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, ClipboardList, LogOut, Package, Store } from "lucide-react";
import clsx from "clsx";

const LINKS = [
  { href: "/admin", label: "Painel", icon: Store },
  { href: "/admin/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/relatorios", label: "Relatórios", icon: BarChart3 },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <nav className="print:hidden border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-2">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-2 rounded-lg px-4 py-2.5 text-base font-medium transition-colors",
              pathname === href ? "bg-rose-600 text-white" : "text-slate-700 hover:bg-slate-100"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
        <button
          onClick={handleLogout}
          className="ml-auto flex items-center gap-2 rounded-lg px-4 py-2.5 text-base font-medium text-slate-500 hover:bg-slate-100"
        >
          <LogOut size={20} /> Sair
        </button>
      </div>
    </nav>
  );
}
