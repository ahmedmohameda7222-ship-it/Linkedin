import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";
import { getClientIp, getCountry, hashIp } from "@/lib/server-utils";

type RouteContext = {
  params: { slug: string };
};

function errorPage(title: string, message: string, status = 404) {
  return new NextResponse(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:Arial,sans-serif;background:#f6f8fb;margin:0;display:grid;place-items:center;min-height:100vh;color:#0f172a}.card{max-width:560px;background:white;border:1px solid #e2e8f0;border-radius:24px;padding:32px;box-shadow:0 18px 45px rgba(15,23,42,.08)}p{color:#475569;line-height:1.7}</style></head><body><main class="card"><h1>${title}</h1><p>${message}</p></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } }
  );
}

export async function GET(request: NextRequest, context: RouteContext) {
  const slug = context.params.slug?.trim();
  if (!slug) return errorPage("Link not found", "This tracking link is invalid.");

  const supabase = createServerSupabase();
  const ipHash = await hashIp(getClientIp(request));
  const referrer = request.headers.get("referer");
  const userAgent = request.headers.get("user-agent");
  const country = getCountry(request);

  const { data, error } = await supabase.rpc("record_public_click", {
    p_slug: slug,
    p_referrer: referrer,
    p_user_agent: userAgent,
    p_ip_hash: ipHash,
    p_country: country
  });

  if (error) {
    console.error("record_public_click failed", error.message);
    return errorPage("Temporary error", "The tracking link could not be processed right now.", 500);
  }

  const rows = Array.isArray(data) ? data : [];
  const targetUrl = rows[0]?.target_url as string | null | undefined;

  if (!targetUrl) return errorPage("Link not found", "This tracking link does not exist, is inactive, or has no LinkedIn target URL.");

  return NextResponse.redirect(targetUrl, { status: 302 });
}
