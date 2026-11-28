import { round } from "./math";
import { fitRatio } from "./score";
import type { CareerModel } from "./model";
import type { RoleRequirement, SkillDef, SkillLevel, Snapshot } from "./types";

export interface Factor {
  label: string;
  value: number;
  max: number;
  note: string;
}

export interface Heuristic {
  value: number;
  confidence: number;
  factors: Factor[];
  explanation: string;
}

function total(factors: Factor[]): number {
  const max = factors.reduce((s, f) => s + f.max, 0);
  return max === 0 ? 0 : round((100 * factors.reduce((s, f) => s + f.value, 0)) / max, 1);
}

// Job Career Fit ------------------------------------------------------------

export interface JobFit {
  fit: number;
  breakdown: { skillId: string; required: number; importance: number; level: number | null; met: number }[];
  unknown: string[];
}

export function jobFit(reqs: readonly RoleRequirement[], levels: Record<string, SkillLevel>): JobFit {
  const breakdown = reqs.map((r) => {
    const level = levels[r.skillId]?.level ?? null;
    return { skillId: r.skillId, required: r.required, importance: r.importance, level, met: Math.min(level ?? 0, r.required) };
  });
  return {
    fit: round(fitRatio([...reqs], levels), 1),
    breakdown,
    unknown: breakdown.filter((b) => b.level === null).map((b) => b.skillId),
  };
}

// Project Intelligence -------------------------------------------------------

export interface ProjectInput {
  name: string;
  description: string | null;
  url: string | null;
  skillIds: string[];
}

export function projectSignal(p: ProjectInput, model: CareerModel): Heuristic {
  const desc = (p.description ?? "").trim();
  const words = desc ? desc.split(/\s+/).length : 0;
  const hasNumbers = /\d/.test(desc);
  const roleSkills = new Set(model.role?.requirements.map((r) => r.skillId) ?? []);
  const relevant = p.skillIds.filter((s) => roleSkills.has(s)).length;
  const backed = p.skillIds.filter((s) => (model.levels[s]?.level ?? null) !== null).length;
  const factors: Factor[] = [
    { label: "Skills linked", value: Math.min(p.skillIds.length, 4), max: 4, note: `${p.skillIds.length} linked, up to 4 count` },
    { label: "Role relevance", value: Math.min(relevant, 3), max: 3, note: `${relevant} linked skills are in the target role` },
    { label: "Description detail", value: Math.min(words, 60) / 20, max: 3, note: `${words} words, 60 or more scores full` },
    { label: "Measured outcome", value: hasNumbers ? 2 : 0, max: 2, note: hasNumbers ? "Mentions a number" : "No figure such as users, latency or size" },
    { label: "Public link", value: p.url ? 1 : 0, max: 1, note: p.url ? "Link present" : "No link" },
    { label: "Evidence backing", value: Math.min(backed, 3), max: 3, note: `${backed} linked skills have active evidence` },
  ];
  return {
    value: total(factors),
    confidence: round(p.skillIds.length === 0 ? 0.2 : Math.min(1, 0.4 + backed * 0.2), 2),
    factors,
    explanation: "Points per factor, divided by the maximum. Text checks only; the project itself is not inspected.",
  };
}

// Resume Signal ---------------------------------------------------------------

const ACTION_VERBS = ["built", "designed", "led", "implemented", "reduced", "improved", "shipped", "created", "migrated", "optimized", "automated", "wrote", "owned", "launched", "scaled"];
const SECTIONS = ["education", "experience", "projects", "skills"];

export function resumeSignal(text: string, skills: readonly SkillDef[], model: CareerModel): Heuristic {
  const t = text.toLowerCase();
  const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const quantified = lines.filter((l) => /\d/.test(l) && l.length > 20).length;
  const verbs = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`).test(t)).length;
  const sections = SECTIONS.filter((s) => t.includes(s)).length;
  const roleSkills = model.role?.requirements.map((r) => r.skillId) ?? [];
  const mentioned = roleSkills.filter((id) => {
    const name = skills.find((s) => s.id === id)?.name.toLowerCase() ?? id;
    return t.includes(name.toLowerCase());
  });
  const factors: Factor[] = [
    { label: "Length", value: words >= 250 && words <= 900 ? 2 : words >= 120 ? 1 : 0, max: 2, note: `${words} words; 250 to 900 scores full` },
    { label: "Sections", value: sections, max: 4, note: `${sections} of education, experience, projects, skills found` },
    { label: "Quantified lines", value: Math.min(quantified, 5), max: 5, note: `${quantified} lines contain a number` },
    { label: "Action verbs", value: Math.min(verbs, 5), max: 5, note: `${verbs} distinct verbs such as built, reduced, shipped` },
    {
      label: "Role skill coverage",
      value: roleSkills.length ? (4 * mentioned.length) / roleSkills.length : 0,
      max: 4,
      note: `${mentioned.length} of ${roleSkills.length} target role skills named`,
    },
  ];
  return {
    value: total(factors),
    confidence: round(words === 0 ? 0 : Math.min(1, words / 300), 2),
    factors,
    explanation: "Keyword and structure checks on the pasted text. It does not judge writing quality or truthfulness.",
  };
}

// Interview Readiness ---------------------------------------------------------

export function interviewReadiness(model: CareerModel): Heuristic {
  const lv = (id: string) => model.levels[id]?.level ?? 0;
  const s = model.subscores;
  const factors: Factor[] = [
    { label: "DSA level", value: lv("dsa"), max: 100, note: "Coding rounds" },
    { label: "System design level", value: lv("system-design"), max: 100, note: "Design rounds" },
    { label: "Project Proof", value: s.projectProof.value ?? 0, max: 100, note: "Something concrete to discuss" },
    { label: "Communication", value: s.communication.value ?? 0, max: 100, note: "Explaining your work" },
  ];
  const known = [model.levels["dsa"]?.level, model.levels["system-design"]?.level, s.projectProof.value, s.communication.value].filter((v) => v != null).length;
  return {
    value: total(factors),
    confidence: round(known / 4, 2),
    factors,
    explanation: "Equal-weight mean of four engine figures. Unknown inputs count as 0 here, and confidence shows how many were known.",
  };
}

// Momentum --------------------------------------------------------------------

export interface Momentum {
  hasTrend: boolean;
  first: Snapshot | null;
  last: Snapshot | null;
  change: number | null;
  points: Snapshot[];
}

export function momentum(snapshots: readonly Snapshot[]): Momentum {
  const points = [...snapshots].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  if (points.length < 2) return { hasTrend: false, first: points[0] ?? null, last: points[0] ?? null, change: null, points };
  const first = points[0]!;
  const last = points[points.length - 1]!;
  return { hasTrend: true, first, last, change: last.cis - first.cis, points };
}
