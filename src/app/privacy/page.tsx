import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="card mx-auto max-w-3xl">
        <p className="text-sm font-semibold text-blue-600">Privacy</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Privacy note</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-slate-600">
          <p>This app tracks clicks on generated redirect links such as /r/bmw-abc123 and then redirects the visitor to the owner&apos;s LinkedIn profile.</p>
          <p>It does not access LinkedIn analytics. It cannot tell whether a recruiter viewed a LinkedIn profile directly inside LinkedIn. It only counts clicks on links created by this app.</p>
          <p>For every click, the app may store timestamp, referrer, user agent, hashed IP, and country if available from hosting headers. Raw IP addresses are not stored.</p>
          <p>The IP hash is created server-side with a salt. The app does not use invasive fingerprinting and does not use Google Analytics or external tracking services.</p>
          <p>Dashboard data is protected with Supabase Auth and Row Level Security. Users can read only their own profiles, companies, and clicks.</p>
        </div>
        <Link href="/dashboard" className="btn btn-primary mt-8">Back to dashboard</Link>
      </section>
    </main>
  );
}
