"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import CopyButton from "@/components/CopyButton";
import StatCard from "@/components/StatCard";
import { supabase } from "@/lib/supabase";
import type { Click, Company } from "@/lib/types";
import { formatDateTime, getBaseUrl, startOfTodayIso, startOfWeekIso } from "@/lib/utils";

export default function CompanyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [clicks, setClicks] = useState<Click[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { data: companyRow, error } = await supabase
      .from("companies")
      .select("*")
      .eq("id", params.id)
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (error || !companyRow) {
      setMessage(error?.message || "Company not found.");
      return;
    }
    setCompany(companyRow as Company);
    setName(companyRow.name);
    const { data: clickRows } = await supabase
      .from("clicks")
      .select("*")
      .eq("company_id", params.id)
      .eq("user_id", userData.user.id)
      .order("clicked_at", { ascending: false });
    setClicks((clickRows ?? []) as Click[]);
  }

  useEffect(() => { void load(); }, []);

  const stats = useMemo(() => {
    const today = startOfTodayIso();
    const week = startOfWeekIso();
    return {
      total: clicks.length,
      today: clicks.filter((click) => click.clicked_at >= today).length,
      week: clicks.filter((click) => click.clicked_at >= week).length,
      last: clicks[0]?.clicked_at ?? null
    };
  }, [clicks]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!company) return;
    if (name.trim().length < 2) return setMessage("Company name must be at least 2 characters.");
    const { error } = await supabase.from("companies").update({ name: name.trim() }).eq("id", company.id).eq("user_id", company.user_id);
    if (error) return setMessage(error.message);
    setMessage("Saved.");
    await load();
  }

  async function toggle() {
    if (!company) return;
    const { error } = await supabase.from("companies").update({ active: !company.active }).eq("id", company.id).eq("user_id", company.user_id);
    if (error) return setMessage(error.message);
    await load();
  }

  async function remove() {
    if (!company) return;
    if (!confirm(`Delete ${company.name}?`)) return;
    const { error } = await supabase.from("companies").delete().eq("id", company.id).eq("user_id", company.user_id);
    if (error) return setMessage(error.message);
    router.replace("/dashboard/companies");
  }

  const trackingLink = company ? `${getBaseUrl()}/r/${company.slug}` : "";

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <button className="text-left text-sm font-semibold text-blue-600" onClick={() => router.back()}>← Back</button>
        {message ? <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">{message}</div> : null}
        {!company ? <div className="card text-sm text-slate-500">Loading company...</div> : (
          <>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-950">{company.name}</h1>
                <p className="mt-2 text-slate-500">Tracking slug: <code className="rounded bg-slate-100 px-2 py-1">/r/{company.slug}</code></p>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton value={trackingLink} />
                <button onClick={toggle} className="btn btn-secondary">{company.active ? "Deactivate" : "Activate"}</button>
                <button onClick={remove} className="btn btn-danger">Delete</button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard title="Total clicks" value={stats.total} />
              <StatCard title="Clicks today" value={stats.today} />
              <StatCard title="Clicks this week" value={stats.week} />
              <StatCard title="Last click" value={formatDateTime(stats.last)} />
            </div>

            <form onSubmit={save} className="card">
              <h2 className="text-lg font-bold text-slate-950">Edit company</h2>
              <label className="mt-4 block text-sm font-medium text-slate-700">Company name</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                <button className="btn btn-primary shrink-0">Save</button>
              </div>
            </form>

            <div className="card overflow-hidden p-0">
              <div className="border-b border-slate-100 p-5">
                <h2 className="text-lg font-bold text-slate-950">Click history</h2>
                <p className="mt-1 text-sm text-slate-500">Raw IP addresses are not stored.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="px-5 py-4">Time</th><th className="px-5 py-4">Country</th><th className="px-5 py-4">Referrer</th><th className="px-5 py-4">User agent</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clicks.length ? clicks.map((click) => (
                      <tr key={click.id}>
                        <td className="px-5 py-4">{formatDateTime(click.clicked_at)}</td>
                        <td className="px-5 py-4">{click.country || "—"}</td>
                        <td className="px-5 py-4 max-w-xs truncate">{click.referrer || "—"}</td>
                        <td className="px-5 py-4 max-w-md truncate text-slate-500">{click.user_agent || "—"}</td>
                      </tr>
                    )) : <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">No clicks yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
