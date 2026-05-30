"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { makeUniqueSlug } from "@/lib/utils";

export default function AddCompanyForm({ userId, linkedinUrl, onCreated }: { userId: string; linkedinUrl: string | null; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) return setMessage("Company name must be at least 2 characters.");
    setLoading(true);
    setMessage("");

    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = makeUniqueSlug(cleanName);
      const { error } = await supabase.from("companies").insert({
        user_id: userId,
        name: cleanName,
        slug,
        target_url: linkedinUrl,
        active: true
      });
      if (!error) {
        setName("");
        setLoading(false);
        onCreated();
        return;
      }
      if (!error.message.toLowerCase().includes("duplicate")) {
        setLoading(false);
        return setMessage(error.message);
      }
    }

    setLoading(false);
    setMessage("Could not generate a unique slug. Try again.");
  }

  return (
    <form onSubmit={submit} className="card">
      <h2 className="text-lg font-bold text-slate-950">Add company</h2>
      <p className="mt-1 text-sm text-slate-500">Create one tracking link per company/application.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="BMW, Siemens, BSH..." />
        <button disabled={loading} className="btn btn-primary shrink-0">{loading ? "Adding" : "Add company"}</button>
      </div>
      {message ? <p className="mt-3 text-sm text-red-600">{message}</p> : null}
    </form>
  );
}
