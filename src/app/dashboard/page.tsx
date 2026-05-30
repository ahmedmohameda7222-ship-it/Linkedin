"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import AddCompanyForm from "@/components/AddCompanyForm";
import CompanyTable from "@/components/CompanyTable";
import StatCard from "@/components/StatCard";
import { supabase } from "@/lib/supabase";
import type { Click, Company, Profile } from "@/lib/types";
import { startOfTodayIso, startOfWeekIso } from "@/lib/utils";

export default function DashboardPage() {
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [clicks, setClicks] = useState<Click[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setUserId(userData.user.id);

    const [{ data: profileRows }, { data: companyRows }, { data: clickRows }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", userData.user.id).maybeSingle(),
      supabase.from("companies").select("*").eq("user_id", userData.user.id).order("created_at", { ascending: false }),
      supabase.from("clicks").select("*").eq("user_id", userData.user.id).order("clicked_at", { ascending: false })
    ]);

    setProfile(profileRows as Profile | null);
    setCompanies((companyRows ?? []) as Company[]);
    setClicks((clickRows ?? []) as Click[]);
  }

  useEffect(() => { void load(); }, []);

  const stats = useMemo(() => {
    const today = startOfTodayIso();
    const week = startOfWeekIso();
    return {
      totalClicks: clicks.length,
      totalCompanies: companies.length,
      todayClicks: clicks.filter((click) => click.clicked_at >= today).length,
      weekClicks: clicks.filter((click) => click.clicked_at >= week).length
    };
  }, [clicks, companies]);

  async function toggle(company: Company) {
    const { error } = await supabase.from("companies").update({ active: !company.active }).eq("id", company.id).eq("user_id", userId);
    if (error) return setMessage(error.message);
    await load();
  }

  async function remove(company: Company) {
    if (!confirm(`Delete ${company.name}? This also deletes its click history.`)) return;
    const { error } = await supabase.from("companies").delete().eq("id", company.id).eq("user_id", userId);
    if (error) return setMessage(error.message);
    await load();
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Dashboard</h1>
          <p className="mt-2 text-slate-500">Track generated LinkedIn redirect links for your job applications.</p>
        </div>

        {!profile?.linkedin_url ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Add your LinkedIn URL in Settings before sharing tracking links.
          </div>
        ) : null}
        {message ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{message}</div> : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total clicks" value={stats.totalClicks} />
          <StatCard title="Companies" value={stats.totalCompanies} />
          <StatCard title="Clicks today" value={stats.todayClicks} />
          <StatCard title="Clicks this week" value={stats.weekClicks} />
        </div>

        {userId ? <AddCompanyForm userId={userId} linkedinUrl={profile?.linkedin_url ?? null} onCreated={load} /> : null}
        <CompanyTable companies={companies} clicks={clicks} onToggle={toggle} onDelete={remove} />
      </div>
    </DashboardShell>
  );
}
