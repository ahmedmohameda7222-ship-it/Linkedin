"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import Loading from "@/components/Loading";

export default function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.replace("/login");
        return;
      }
      setUser(data.user);
      await supabase.from("profiles").upsert({ user_id: data.user.id }, { onConflict: "user_id" });
      setLoading(false);
    });
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) return <Loading label="Checking login" />;

  const nav = [
    ["/dashboard", "Overview"],
    ["/dashboard/companies", "Companies"],
    ["/dashboard/settings", "Settings"],
    ["/privacy", "Privacy"]
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Recruiter Link Tracker</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {nav.map(([href, label]) => (
              <Link key={href} href={href} className={`rounded-xl px-3 py-2 text-sm font-semibold ${pathname === href ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                {label}
              </Link>
            ))}
            <button onClick={logout} className="btn btn-danger">Log out</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
