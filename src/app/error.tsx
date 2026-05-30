"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <section className="card max-w-lg text-center">
        <h1 className="text-2xl font-bold text-slate-950">Something went wrong</h1>
        <p className="mt-2 text-sm text-slate-500">The app hit an unexpected error.</p>
        <button className="btn btn-primary mt-6" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
