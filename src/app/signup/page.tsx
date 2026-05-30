"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LINKEDIN_URL, supabase } from "@/lib/supabase";
import { isValidLinkedInUrl } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState(DEFAULT_LINKEDIN_URL);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (!isValidLinkedInUrl(linkedinUrl)) return setMessage("Enter a valid LinkedIn profile URL like https://www.linkedin.com/in/example/");
    if (password.length < 6) return setMessage("Password must be at least 6 characters.");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) {
      setLoading(false);
      return setMessage(error.message);
    }
    if (data.user) {
      await supabase.from("profiles").upsert({ user_id: data.user.id, full_name: fullName, linkedin_url: linkedinUrl }, { onConflict: "user_id" });
    }
    setLoading(false);
    router.replace("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <form onSubmit={submit} className="card mx-auto max-w-xl">
        <h1 className="text-2xl font-bold text-slate-950">Create account</h1>
        <p className="mt-1 text-sm text-slate-500">Your links and clicks stay private to your account.</p>
        <label className="mt-6 block text-sm font-medium text-slate-700">Full name</label>
        <input className="input mt-2" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <label className="mt-4 block text-sm font-medium text-slate-700">Email</label>
        <input className="input mt-2" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        <label className="mt-4 block text-sm font-medium text-slate-700">Password</label>
        <input className="input mt-2" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        <label className="mt-4 block text-sm font-medium text-slate-700">LinkedIn profile URL</label>
        <input className="input mt-2" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} required />
        {message ? <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{message}</p> : null}
        <button disabled={loading} className="btn btn-primary mt-6 w-full">{loading ? "Creating" : "Create account"}</button>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link className="font-semibold text-blue-600" href="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
