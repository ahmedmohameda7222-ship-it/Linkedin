import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <section className="card max-w-lg text-center">
        <h1 className="text-2xl font-bold text-slate-950">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">The page you requested does not exist.</p>
        <Link href="/login" className="btn btn-primary mt-6">Go to login</Link>
      </section>
    </main>
  );
}
