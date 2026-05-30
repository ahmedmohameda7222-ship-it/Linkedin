"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import AddCompanyForm from "@/components/AddCompanyForm";
import CompanyTable from "@/components/CompanyTable";
import { supabase } from "@/lib/supabase";
import type { Click, Company, Profile } from "@/lib/types";

export default function CompaniesPage() {
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [clicks, setClicks] = useState<Click[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setUserId(userData.user.id);
    const [{ data: profileRow }, { data: companyRows }, { data: clickRows }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", userData.user.id).maybeSingle(),
      supabase.from("companies").select("*").eq("user_id", userData.user.id).order("created_at", { ascending: false }),
      supabase.from("clicks").select("*").eq("user_id", userData.user.id).order("clicked_at", { ascending: false })
    ]);
    setProfile(profileRow as Profile | null);
    setCompanies((companyRows ?? []) as Company[]);
    setClicks((clickRows ?? []) as Click[]);
  }

  useEffect(() => { void load(); }, []);

  async function toggle(company: Company) {
    const { error } = await supabase.from("companies").update({ active: !company.active }).eq("id", company.id).eq("user_id", userId);
    if (error) return setMessage(error.message);
    await load();
  }

  async function remove(company: Company) {
    if (!confirm(`Delete ${company.name}?`)) return;
    const { error } = await supabase.from("companies").delete().eq("id", company.id).eq("user_id", userId);
    if (error) return setMessage(error.message);
    await load();
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">Companies</h1>
          <p className="mt-2 text-slate-500">Create, copy, deactivate, or delete tracking links.</p>
        </div>
        {message ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{message}</div> : null}
        {userId ? <AddCompanyForm userId={userId} linkedinUrl={profile?.linkedin_url ?? null} onCreated={load} /> : null}
        <CompanyTable companies={companies} clicks={clicks} onToggle={toggle} onDelete={remove} />
      </div>
    </DashboardShell>
  );
}
