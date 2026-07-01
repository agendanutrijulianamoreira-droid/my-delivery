"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { OrderNotifier } from "@/components/admin/OrderNotifier";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => {
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        setChecked(true);
      })
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  if (!checked) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-rose-500" size={32} />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav />
      <OrderNotifier />
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </div>
  );
}
