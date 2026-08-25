export function formatINR(paise: number): string {
  const rupees = Math.floor(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatINRCompact(paise: number): string {
  const rupees = Math.floor(paise / 100);
  return `₹${new Intl.NumberFormat("en-IN").format(rupees)}`;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees) * 100;
}

export function paiseToRupees(paise: number): number {
  return Math.floor(paise / 100);
}

export function timeAgo(iso: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function detectInputType(value: string): "url" | "handle" {
  const trimmed = value.trim();
  if (trimmed.startsWith("@") || /^[a-zA-Z0-9._]+$/.test(trimmed)) {
    if (!trimmed.includes(".") || trimmed.startsWith("@")) return "handle";
  }
  return "url";
}

export function normalizeUrlOrHandle(value: string): { url: string; handle: string | null } {
  const trimmed = value.trim();
  if (detectInputType(trimmed) === "handle") {
    const handle = trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
    return { url: `https://x.com/${handle.slice(1)}`, handle };
  }
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return { url: withProto, handle: null };
}

export function faviconForUrl(url: string): string {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return "/favicon.ico";
  }
}
