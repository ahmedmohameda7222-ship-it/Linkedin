export function isValidLinkedInUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && url.hostname.toLowerCase().endsWith("linkedin.com") && url.pathname.startsWith("/in/");
  } catch {
    return false;
  }
}

export function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "company";
}

export function randomSuffix(length = 6): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let output = "";
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  for (const value of values) output += chars[value % chars.length];
  return output;
}

export function makeUniqueSlug(companyName: string): string {
  return `${slugify(companyName)}-${randomSuffix(6)}`;
}

export function getBaseUrl(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function startOfTodayIso(): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

export function startOfWeekIso(): string {
  const date = new Date();
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - diff);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}
