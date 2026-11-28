/** Site identity. Every value is read from env with a safe default so the build works with none set. */

function clean(v: string | undefined): string | null {
  const t = v?.trim();
  return t ? t : null;
}

const rawUrl = clean(process.env.NEXT_PUBLIC_SITE_URL);

export const site = {
  name: "CareerOS",
  operatorName: clean(process.env.SITE_OPERATOR_NAME) ?? "the CareerOS operator",
  operatorConfigured: clean(process.env.SITE_OPERATOR_NAME) !== null,
  contactEmail: clean(process.env.CONTACT_EMAIL) ?? "contact address not yet configured",
  contactConfigured: clean(process.env.CONTACT_EMAIL) !== null,
  url: (rawUrl ?? "http://localhost:3000").replace(/\/+$/, ""),
  governingLaw: clean(process.env.GOVERNING_LAW),
  legalUpdated: "2026-10-22",
  description:
    "CareerOS turns the projects, jobs and certificates you add into skill levels, compares them with the role you want, and ranks the next action by gap closed per hour.",
} as const;

/** Indexable only once a real custom domain is configured. */
export function isIndexable(url: string | null = rawUrl): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return !(host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app"));
  } catch {
    return false;
  }
}
