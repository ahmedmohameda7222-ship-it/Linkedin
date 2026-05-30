"use client";

import { FormEvent, useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { DEFAULT_LINKEDIN_URL, supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import { isValidLinkedInUrl } from "@/lib/utils";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState(DEFAULT_LINKEDIN_URL);
  const [message, setMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");

  async function load() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { data } = await supabase.from("profiles").select("*").eq("user_id", userData.user.id).maybeSingle();
    const row = data as Profile | null;
    setProfile(row);
    setFullName(row?.full_name ?? "");
    setLinkedinUrl(row?.linkedin_url ?? DEFAULT_LINKEDIN_URL);
  }

  useEffect(() => { void load(); }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return setMessage("Not logged in.");
    if (!isValidLinkedInUrl(linkedinUrl)) return setMessage("Enter a valid LinkedIn profile URL like https://www.linkedin.com/in/example/");
    const { error } = await supabase.from("profiles").upsert({ user_id: userData.user.id, full_name: fullName.trim(), linkedin_url: linkedinUrl.trim() }, { onConflict: "user_id" });
    setMessage(error ? error.message : "Settings saved.");
    await load();
  }

  async function updatePassword() {
    if (newPassword.length < 6) return setMessage("Password must be at least 6 characters.");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setMessage(error ? error.message : "Password updated.");
    setNewPassword("");
  }

  return (
    <DashboardShell>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-950">Settings</h1>
        <p className="mt-2 text-slate-500">This LinkedIn URL is where your tracking links redirect.</p>
        <form onSubmit={save} className="card mt-6">
          <label className="block text-sm font-medium text-slate-700">Full name</label>
          <input className="input mt-2" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <label className="mt-4 block text-sm font-medium text-slate-700">LinkedIn profile URL</label>
          <input className="input mt-2" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} required />
          <button className="btn btn-primary mt-6">Save LinkedIn URL</button>
          {message ? <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{message}</p> : null}
        </form>

        <div className="card mt-6">
          <h2 className="text-lg font-bold text-slate-950">Password</h2>
          <p className="mt-1 text-sm text-slate-500">Use this after opening a Supabase password reset link or while logged in.</p>
          <input className="input mt-4" type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <button type="button" onClick={updatePassword} className="btn btn-secondary mt-4">Update password</button>
        </div>
      </div>
    </DashboardShell>
  );
}
