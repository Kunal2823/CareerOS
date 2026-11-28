/**
 * The 20 ENGINE_SPEC fixtures in a form that runs anywhere, so /demo can execute
 * them live in the browser. The Vitest suite in src/engine/__tests__ is the
 * authority; tests/unit/engine-checks.test.ts asserts these agree with it.
 */
import {
  activeEvidence,
  combineSubscores,
  completeAction,
  computeGaps,
  computeModel,
  explainChange,
  rankActions,
  rankCandidates,
  round,
  runWhatIf,
  skillLevelFromActive,
  type Evidence,
} from "@/engine";
import { ACTIONS, ROLES, SKILLS } from "./taxonomy";
import { seedState } from "./seed";

export interface CheckResult {
  id: string;
  input: string;
  expected: string;
  actual: string;
  pass: boolean;
}

const NOW = "2026-10-01";
const rec = (p: Partial<Evidence> & { id: string }): Evidence => ({
  skillId: "java",
  type: "project",
  strength: 0.8,
  verification: "verified",
  occurredAt: NOW,
  source: `src_${p.id}`,
  ...p,
});
const lvl = (rs: Evidence[]) => {
  const l = skillLevelFromActive("java", activeEvidence(rs, NOW).active, NOW);
  return { level: l.level === null ? null : round(l.level, 1), conf: round(l.confidence, 2) };
};
const F3 = [rec({ id: "a", verification: "claimed", strength: 0.6, source: "s1" }), rec({ id: "b", verification: "inferred", strength: 0.5, source: "s2" })];
const demo = (s = seedState()) => ({ now: NOW, evidence: s.evidence, profile: { ...s.profile, projectCount: s.projects.length }, roles: ROLES, skills: SKILLS });

type Def = [string, string, string, () => string];

const DEFS: Def[] = [
  ["F1", "one verified, strength 0.8, today", "level 80.0, confidence 0.50", () => { const r = lvl([rec({ id: "x" })]); return `level ${r.level?.toFixed(1)}, confidence ${r.conf.toFixed(2)}`; }],
  ["F2", "one verified 0.8, 540 days old", "level 40.0, confidence 0.25", () => { const r = lvl([rec({ id: "x", occurredAt: "2025-04-09" })]); return `level ${r.level?.toFixed(1)}, confidence ${r.conf.toFixed(2)}`; }],
  ["F3", "claimed 0.6 + inferred 0.5, today", "level 44.7", () => `level ${lvl(F3).level?.toFixed(1)}`],
  ["F4", "F3 plus a copy differing only in id", "level 44.7", () => `level ${lvl([...F3, { ...F3[1]!, id: "b2" }]).level?.toFixed(1)}`],
  ["F5", "F3 plus inferred 0.6 superseding the claimed record", "level 55.2", () => `level ${lvl([...F3, rec({ id: "c", verification: "inferred", strength: 0.6, source: "s3", supersedes: "a" })]).level?.toFixed(1)}`],
  ["F6", "F1 plus a record dated 2027-01-01", "level 80.0, future flagged", () => { const rs = [rec({ id: "x" }), rec({ id: "f", occurredAt: "2027-01-01" })]; const f = activeEvidence(rs, NOW).dropped.some((d) => d.reason === "future"); return `level ${lvl(rs).level?.toFixed(1)}${f ? ", future flagged" : ""}`; }],
  ["F7", "one verified 0.8, 2160 days old", "level 20.0", () => `level ${lvl([rec({ id: "x", occurredAt: "2020-11-01" })]).level?.toFixed(1)}`],
  ["F8", "required 70, level 44.7, importance 0.8", "gap 20.24", () => { const g = computeGaps({ id: "r", name: "", summary: "", requirements: [{ skillId: "java", required: 70, importance: 0.8 }] }, { java: { skillId: "java", level: 44.7, confidence: 1, evidenceCount: 1, stalenessDays: 0, stale: false, contributions: [] } }); return `gap ${round(g[0]!.gap, 2).toFixed(2)}`; }],
  ["F9", "DSA 80, Technical Depth 60, Profile Strength 50", "CIS 656, confidence 0.45, displayable", () => { const r = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50 }); return `CIS ${r.value}, confidence ${r.confidence.toFixed(2)}${r.displayable ? ", displayable" : ""}`; }],
  ["F10", "empty profile", "all levels null, not displayable, no NaN", () => { const m = computeModel({ now: NOW, evidence: [], profile: { headline: null, education: null, targetRoleId: null, weeklyHours: null, resumeText: null, projectCount: 0 }, roles: ROLES, skills: SKILLS }); const allNull = Object.values(m.levels).every((l) => l.level === null); const nan = JSON.stringify(m, (_k, v) => (typeof v === "number" && Number.isNaN(v) ? "NaN!" : v)).includes("NaN!"); return `${allNull ? "all levels null" : "some level set"}, ${m.cis.displayable ? "displayable" : "not displayable"}, ${nan ? "NaN found" : "no NaN"}`; }],
  ["F11", "A: +12 in 8 h, B: +9 in 4 h, 10 h per week", "B first, 2.25 vs 1.50", () => { const r = rankCandidates([{ id: "A", delta: 12, effortHours: 8 }, { id: "B", delta: 9, effortHours: 4 }], 10).ranked; return `${r[0]!.id} first, ${r[0]!.perHour.toFixed(2)} vs ${r[1]!.perHour.toFixed(2)}`; }],
  ["F12", "C: +20 in 30 h, 10 h per week", "C excluded", () => (rankCandidates([{ id: "C", delta: 20, effortHours: 30 }], 10).excluded.some((x) => x.id === "C") ? "C excluded" : "C ranked")],
  ["F13", "sample evidence in reverse order", "identical outputs", () => { const i = demo(); const a = computeModel(i); const b = computeModel({ ...i, evidence: [...i.evidence].reverse() }); return JSON.stringify([a.levels, a.cis, a.gaps]) === JSON.stringify([b.levels, b.cis, b.gaps]) ? "identical outputs" : "outputs differ"; }],
  ["F14", "add one verified AWS record", "AWS level does not decrease", () => { const i = demo(); const a = computeModel(i).levels.aws?.level ?? 0; const b = computeModel({ ...i, evidence: [...i.evidence, rec({ id: "n", skillId: "aws", strength: 0.5 })] }).levels.aws?.level ?? 0; return b >= a ? "AWS level does not decrease" : "AWS level decreased"; }],
  ["F15", "What-If, then Reset", "saved profile unchanged", () => { const s = seedState(); const before = JSON.stringify(s); const i = demo(s); runWhatIf(i, computeModel(i), [{ skillId: "aws", type: "project", strength: 0.8 }]); return JSON.stringify(s) === before ? "saved profile unchanged" : "profile changed"; }],
  ["F16", "complete one action three times", "1 record, ranked no more", () => { const i = demo(); const a = ACTIONS.find((x) => x.id === "design-doc")!; let ev: readonly Evidence[] = i.evidence; for (let k = 0; k < 3; k++) ev = completeAction(a, ev, NOW); const n = ev.filter((e) => e.id === "ev_action_design-doc").length; const m = computeModel({ ...i, evidence: ev }); const ranked = rankActions({ ...i, evidence: ev }, m, ACTIONS).ranked.some((r) => r.action.id === a.id); return `${n} record, ${ranked ? "still ranked" : "ranked no more"}`; }],
  ["F17", "full demo twice from reset", "identical", () => { const run = () => { const i = demo(seedState()); const m = computeModel(i); return JSON.stringify([m.levels, m.subscores, m.cis, m.gaps, rankActions(i, m, ACTIONS).ranked.map((r) => [r.action.id, r.delta])]); }; return run() === run() ? "identical" : "different"; }],
  ["F18", "F3 plus a tombstone of the inferred record", "level 21.0", () => `level ${lvl([...F3, rec({ id: "t", isTombstone: true, strength: 0, source: "s4", supersedes: "b" })]).level?.toFixed(1)}`],
  ["F19", "F9 plus Project Proof 10 newly measured", "CIS 485, confidence 0.65, names Project Proof", () => { const b = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50 }); const a = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50, projectProof: 10 }); const named = explainChange(b, a).some((n) => n.includes("Newly measured: Project Proof")); return `CIS ${a.value}, confidence ${a.confidence.toFixed(2)}${named ? ", names Project Proof" : ""}`; }],
  ["F20", "A, B supersedes A, C supersedes B", "only C active, level 36.0", () => { const rs = [rec({ id: "A", verification: "claimed", strength: 0.6, source: "s1" }), rec({ id: "B", verification: "inferred", strength: 0.5, source: "s2", supersedes: "A" }), rec({ id: "C", verification: "inferred", strength: 0.6, source: "s3", supersedes: "B" })]; const act = activeEvidence(rs, NOW).active.map((e) => e.id).join(","); return `${act === "C" ? "only C active" : `active ${act}`}, level ${lvl(rs).level?.toFixed(1)}`; }],
];

export function runEngineChecks(): CheckResult[] {
  return DEFS.map(([id, input, expected, fn]) => {
    let actual: string;
    try {
      actual = fn();
    } catch (e) {
      actual = `error: ${e instanceof Error ? e.message : String(e)}`;
    }
    return { id, input, expected, actual, pass: actual === expected };
  });
}

export const CHECK_META: CheckResult[] = DEFS.map(([id, input, expected]) => ({ id, input, expected, actual: "", pass: false }));
