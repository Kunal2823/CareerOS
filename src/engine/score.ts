import { DISPLAY_MIN_CONFIDENCE, DSA_SKILL_ID, SUBSCORE_LABELS, SUBSCORE_WEIGHTS } from "./constants";
import { contribution, vw } from "./evidence";
import { noisyOr, round } from "./math";
import type { CisResult, Evidence, EvidenceType, Gap, ProfileInput, RoleDef, SkillLevel, Subscore, SubscoreId } from "./types";
import { SUBSCORE_IDS } from "./types";

export function computeGaps(role: RoleDef, levels: Record<string, SkillLevel>): Gap[] {
  return role.requirements
    .map((r) => {
      const sl = levels[r.skillId];
      const level = sl?.level ?? null;
      const gap = Math.max(0, r.required - (level ?? 0)) * r.importance;
      return {
        skillId: r.skillId,
        required: r.required,
        importance: r.importance,
        level,
        gap,
        noEvidence: level === null,
        stale: sl?.stale ?? false,
      };
    })
    .sort((a, b) => b.gap - a.gap || (a.skillId < b.skillId ? -1 : 1));
}

/** sum(importance x min(level, req)) / sum(importance x req), unknown level counts as 0. */
export function fitRatio(reqs: RoleDef["requirements"], levels: Record<string, SkillLevel>): number {
  let num = 0;
  let den = 0;
  for (const r of reqs) {
    const lv = levels[r.skillId]?.level ?? 0;
    num += r.importance * Math.min(lv, r.required);
    den += r.importance * r.required;
  }
  return den === 0 ? 0 : (100 * num) / den;
}

function typedNoisyOr(id: SubscoreId, active: readonly Evidence[], types: EvidenceType[], now: string, what: string): Subscore {
  const recs = active.filter((e) => types.includes(e.type));
  const base = { id, label: SUBSCORE_LABELS[id], weight: SUBSCORE_WEIGHTS[id] };
  if (recs.length === 0) {
    return { ...base, value: null, drivers: [], missingInputs: [`No active ${what} evidence`], confidence: 0 };
  }
  const cs = recs.map((e) => ({ e, ...contribution(e, now) })).sort((a, b) => b.c - a.c || (a.id < b.id ? -1 : 1));
  return {
    ...base,
    value: noisyOr(cs.map((x) => x.c)),
    drivers: cs.slice(0, 4).map((x) => `${x.e.title ?? x.e.id}: ${x.e.type}, ${x.e.verification}, contributes ${round(x.c, 3)}`),
    missingInputs: [],
    confidence: Math.min(1, cs.reduce((s, x) => s + x.vw * x.decay, 0) / 2),
  };
}

export const PROFILE_FIELDS = [
  "headline",
  "education",
  "target role",
  "at least 1 project",
  "at least 1 experience",
  "resume text",
  "at least 5 evidenced skills",
  "weekly hours",
] as const;

export function profileFieldsFilled(profile: ProfileInput, active: readonly Evidence[], levels: Record<string, SkillLevel>) {
  const evidenced = Object.values(levels).filter((l) => l.level !== null).length;
  const hasExperience = active.some((e) => e.type === "work" || e.type === "internship");
  const flags = [
    !!profile.headline?.trim(),
    !!profile.education?.trim(),
    !!profile.targetRoleId,
    profile.projectCount >= 1,
    hasExperience,
    !!profile.resumeText?.trim(),
    evidenced >= 5,
    typeof profile.weeklyHours === "number" && profile.weeklyHours > 0,
  ];
  return PROFILE_FIELDS.map((f, i) => ({ field: f, filled: flags[i] === true }));
}

export function computeSubscores(
  role: RoleDef | null,
  levels: Record<string, SkillLevel>,
  active: readonly Evidence[],
  profile: ProfileInput,
  now: string,
): Record<SubscoreId, Subscore> {
  const sub = (id: SubscoreId) => ({ id, label: SUBSCORE_LABELS[id], weight: SUBSCORE_WEIGHTS[id] });

  // Technical depth
  let technicalDepth: Subscore;
  {
    const reqs = (role?.requirements ?? []).filter((r) => r.skillId !== DSA_SKILL_ID);
    const known = reqs.filter((r) => levels[r.skillId]?.level != null);
    if (!role) {
      technicalDepth = { ...sub("technicalDepth"), value: null, drivers: [], missingInputs: ["Target role"], confidence: 0 };
    } else if (known.length === 0) {
      technicalDepth = { ...sub("technicalDepth"), value: null, drivers: [], missingInputs: ["Evidence for any role skill"], confidence: 0 };
    } else {
      const w = known.reduce((s, r) => s + r.importance, 0);
      const v = known.reduce((s, r) => s + r.importance * (levels[r.skillId]?.level ?? 0), 0) / w;
      const conf = known.reduce((s, r) => s + (levels[r.skillId]?.confidence ?? 0), 0) / known.length;
      technicalDepth = {
        ...sub("technicalDepth"),
        value: v,
        drivers: [...known]
          .sort((a, b) => b.importance * (levels[b.skillId]?.level ?? 0) - a.importance * (levels[a.skillId]?.level ?? 0))
          .slice(0, 4)
          .map((r) => `${r.skillId} level ${round(levels[r.skillId]?.level ?? 0, 1)} x importance ${r.importance}`),
        missingInputs: reqs.filter((r) => levels[r.skillId]?.level == null).map((r) => `No evidence for ${r.skillId}`),
        confidence: conf,
      };
    }
  }

  const projectProof = typedNoisyOr("projectProof", active, ["project"], now, "project");
  const industryReadiness = typedNoisyOr("industryReadiness", active, ["work", "internship", "certification"], now, "work, internship or certification");
  const communication = typedNoisyOr("communication", active, ["communication"], now, "communication");

  const dsaLevel = levels[DSA_SKILL_ID];
  const dsa: Subscore =
    dsaLevel?.level != null
      ? { ...sub("dsa"), value: dsaLevel.level, drivers: [`dsa level from ${dsaLevel.evidenceCount} records`], missingInputs: [], confidence: dsaLevel.confidence }
      : { ...sub("dsa"), value: null, drivers: [], missingInputs: ["No DSA evidence"], confidence: 0 };

  const fields = profileFieldsFilled(profile, active, levels);
  const filled = fields.filter((f) => f.filled).length;
  const profileStrength: Subscore = {
    ...sub("profileStrength"),
    value: (100 * filled) / 8,
    drivers: fields.filter((f) => f.filled).map((f) => `Filled: ${f.field}`),
    missingInputs: fields.filter((f) => !f.filled).map((f) => `Missing: ${f.field}`),
    confidence: 1,
  };

  let careerAlignment: Subscore;
  {
    const reqs = role?.requirements ?? [];
    const known = reqs.filter((r) => levels[r.skillId]?.level != null);
    if (!role || known.length < 3) {
      careerAlignment = {
        ...sub("careerAlignment"),
        value: null,
        drivers: [],
        missingInputs: [role ? `Evidence for at least 3 role skills (have ${known.length})` : "Target role"],
        confidence: 0,
      };
    } else {
      careerAlignment = {
        ...sub("careerAlignment"),
        value: fitRatio(reqs, levels),
        drivers: [`${known.length} of ${reqs.length} role skills have evidence`],
        missingInputs: reqs.filter((r) => levels[r.skillId]?.level == null).map((r) => `No evidence for ${r.skillId}`),
        confidence: known.length / reqs.length,
      };
    }
  }

  return { technicalDepth, projectProof, dsa, industryReadiness, communication, profileStrength, careerAlignment };
}

export function combineSubscores(values: Partial<Record<SubscoreId, number | null>>): CisResult {
  let num = 0;
  let wKnown = 0;
  const measured: SubscoreId[] = [];
  const subscores = {} as Record<SubscoreId, number | null>;
  for (const id of SUBSCORE_IDS) {
    const v = values[id];
    subscores[id] = v ?? null;
    if (v === null || v === undefined || !Number.isFinite(v)) continue;
    num += SUBSCORE_WEIGHTS[id] * v;
    wKnown += SUBSCORE_WEIGHTS[id];
    measured.push(id);
  }
  if (wKnown === 0) return { value: null, raw: null, confidence: 0, displayable: false, measured, subscores };
  const raw = (10 * num) / wKnown;
  const confidence = round(wKnown, 2);
  return { value: Math.round(raw), raw, confidence, displayable: confidence >= DISPLAY_MIN_CONFIDENCE, measured, subscores };
}

/** Plain-language notes describing why the CIS moved, including the coverage rule. */
export function explainChange(before: CisResult, after: CisResult): string[] {
  const notes: string[] = [];
  const fmt = (v: number | null) => (v === null ? "unmeasured" : String(round(v, 1)));
  const newly = SUBSCORE_IDS.filter((id) => before.subscores[id] == null && after.subscores[id] != null);
  const lost = SUBSCORE_IDS.filter((id) => before.subscores[id] != null && after.subscores[id] == null);
  for (const id of newly) {
    const v = after.subscores[id] as number;
    const dir =
      before.raw !== null && after.raw !== null
        ? after.raw < before.raw
          ? "moved down"
          : after.raw > before.raw
            ? "moved up"
            : "did not move"
        : "changed";
    notes.push(
      `Newly measured: ${SUBSCORE_LABELS[id]} (${round(v, 1)}). The score is an average over measured areas, so it ${dir} while coverage rose from ${before.confidence.toFixed(2)} to ${after.confidence.toFixed(2)}.`,
    );
  }
  for (const id of lost) notes.push(`No longer measured: ${SUBSCORE_LABELS[id]}. Coverage fell to ${after.confidence.toFixed(2)}.`);
  for (const id of SUBSCORE_IDS) {
    const a = before.subscores[id];
    const b = after.subscores[id];
    if (a != null && b != null && round(a, 1) !== round(b, 1)) notes.push(`${SUBSCORE_LABELS[id]}: ${fmt(a)} to ${fmt(b)}.`);
  }
  if (notes.length === 0) notes.push("No subscore changed at one decimal place.");
  return notes;
}

export { vw };
