const DAY_MS = 86_400_000;

export function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}

/** Parses YYYY-MM-DD (or a full ISO string) to UTC midnight ms. NaN when invalid. */
export function dayMs(iso: string): number {
  if (typeof iso !== "string" || iso.length < 10) return Number.NaN;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return Number.NaN;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const t = Date.UTC(y, mo - 1, d);
  const check = new Date(t);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return Number.NaN;
  return t;
}

/** Whole days from `from` to `to`. */
export function daysBetween(from: string, to: string): number {
  return Math.floor((dayMs(to) - dayMs(from)) / DAY_MS);
}

export function isValidDate(iso: string): boolean {
  return Number.isFinite(dayMs(iso));
}

export function noisyOr(cs: number[]): number {
  let p = 1;
  for (const c of cs) p *= 1 - c;
  return 100 * (1 - p);
}
