/**
 * Plain-language wording for engine output. Presentation only: nothing here feeds back into the engine,
 * and the exact numbers stay available under every "Why?" receipt.
 */

/** Presentation bands for the 0 to 1000 Career Intelligence Score. These are labels, not engine output. */
export const READINESS_BANDS: readonly { min: number; label: string }[] = [
  { min: 800, label: "Strong position" },
  { min: 600, label: "Good progress" },
  { min: 400, label: "Building" },
  { min: 200, label: "Early progress" },
  { min: 0, label: "Just starting" },
];

export function readinessLabel(value: number | null): string {
  if (value === null) return "Not enough proof yet";
  return READINESS_BANDS.find((b) => value >= b.min)?.label ?? "Just starting";
}

export function effortLabel(hours: number): string {
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

/** "About +31 points", rounded to a whole number so no one has to read decimals. */
export function approxPoints(delta: number): string {
  const n = Math.round(delta);
  return `About ${n >= 0 ? "+" : ""}${n} ${Math.abs(n) === 1 ? "point" : "points"}`;
}

export interface MomentumLike {
  hasTrend: boolean;
  change: number | null;
  first: { at: string } | null;
}

function monthName(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? isoDate : d.toLocaleString("en", { month: "long", timeZone: "UTC" });
}

/** One sentence about progress, for example "You have gained 225 points since May." */
export function progressLine(m: MomentumLike): string | null {
  if (!m.hasTrend || m.change === null || !m.first) return null;
  const since = monthName(m.first.at);
  if (m.change > 0) return `You have gained ${m.change} ${m.change === 1 ? "point" : "points"} since ${since}.`;
  if (m.change < 0) return `You are ${Math.abs(m.change)} ${Math.abs(m.change) === 1 ? "point" : "points"} lower than in ${since}.`;
  return `No change since ${since}.`;
}
