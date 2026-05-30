"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setMessage(error.message);
    router.replace("/dashboard");
  }

  async function resetPassword() {
    if (!email.includes("@")) return setMessage("Enter your email first, then click reset password.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/dashboard/settings`
    });
    setMessage(error ? error.message : "Password reset email sent if the account exists.");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">LinkedIn Recruiter Link Tracker</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
            Know which CV links get opened.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Create tracking links for each company. The app records the click in Supabase, then redirects to the user&apos;s LinkedIn profile.
          </p>
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
            It does not access LinkedIn analytics and cannot prove that someone viewed your profile inside LinkedIn. It only tracks clicks on generated links.
          </div>
        </div>

        <form onSubmit={submit} className="card">
          <h2 className="text-2xl font-bold text-slate-950">Log in</h2>
          <p className="mt-1 text-sm text-slate-500">Access your private dashboard.</p>
          <label className="mt-6 block text-sm font-medium text-slate-700">Email</label>
          <input className="input mt-2" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          <label className="mt-4 block text-sm font-medium text-slate-700">Password</label>
          <input className="input mt-2" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          {message ? <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{message}</p> : null}
          <button disabled={loading} className="btn btn-primary mt-6 w-full">{loading ? "Logging in" : "Log in"}</button>
          <button type="button" onClick={resetPassword} className="btn btn-secondary mt-3 w-full">Reset password</button>
          <p className="mt-5 text-center text-sm text-slate-500">
            No account? <Link className="font-semibold text-blue-600" href="/signup">Create one</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
