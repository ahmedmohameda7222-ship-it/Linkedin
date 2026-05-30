"use client";

import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import { formatDateTime, getBaseUrl } from "@/lib/utils";
import type { Company, Click } from "@/lib/types";

type Row = Company & { clicksCount: number; lastClick: string | null };

export default function CompanyTable({ companies, clicks, onToggle, onDelete }: { companies: Company[]; clicks: Click[]; onToggle: (company: Company) => void; onDelete: (company: Company) => void }) {
  const rows: Row[] = companies.map((company) => {
    const companyClicks = clicks.filter((click) => click.company_id === company.id);
    const lastClick = companyClicks.sort((a, b) => +new Date(b.clicked_at) - +new Date(a.clicked_at))[0]?.clicked_at ?? null;
    return { ...company, clicksCount: companyClicks.length, lastClick };
  });

  if (!rows.length) {
    return <div className="card text-sm text-slate-500">No companies yet. Add your first company above.</div>;
  }

  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Company</th>
              <th className="px-5 py-4">Tracking link</th>
              <th className="px-5 py-4">Clicks</th>
              <th className="px-5 py-4">Last click</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const link = `${getBaseUrl()}/r/${row.slug}`;
              return (
                <tr key={row.id} className="align-top">
                  <td className="px-5 py-4 font-semibold text-slate-950">{row.name}</td>
                  <td className="px-5 py-4"><code className="rounded-lg bg-slate-100 px-2 py-1 text-xs">/r/{row.slug}</code></td>
                  <td className="px-5 py-4">{row.clicksCount}</td>
                  <td className="px-5 py-4 text-slate-500">{formatDateTime(row.lastClick)}</td>
                  <td className="px-5 py-4"><span className={`badge ${row.active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>{row.active ? "Active" : "Inactive"}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <CopyButton value={link} />
                      <Link className="btn btn-secondary" href={`/dashboard/companies/${row.id}`}>View</Link>
                      <button className="btn btn-secondary" onClick={() => onToggle(row)}>{row.active ? "Deactivate" : "Activate"}</button>
                      <button className="btn btn-danger" onClick={() => onDelete(row)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
