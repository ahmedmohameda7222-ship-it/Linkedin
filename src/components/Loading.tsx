export default function Loading({ label = "Loading" }: { label?: string }) {
  return <div className="p-8 text-sm text-slate-500">{label}...</div>;
}
