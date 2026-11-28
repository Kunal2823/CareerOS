import { PREREQ_MIN_LEVEL, WHATIF_HIGH_FACTOR, WHATIF_LOW_FACTOR } from "./constants";
import { daysBetween, round } from "./math";
import { computeModel, type CareerModel, type EngineInput } from "./model";
import { explainChange } from "./score";
import type { ActionDef, Evidence, EvidenceType } from "./types";

export function actionEvidenceId(actionId: string, n?: number): string {
  return n === undefined ? `ev_action_${actionId}` : `ev_action_${actionId}_${n}`;
}

/** Completion records for an action, derived only from stored evidence. */
export function completionsOf(action: ActionDef, evidence: readonly Evidence[]): Evidence[] {
  const base = actionEvidenceId(action.id);
  return evidence.filter((e) => e.id === base || e.id.startsWith(`${base}_`));
}

export function isCompleted(action: ActionDef, evidence: readonly Evidence[], now: string): boolean {
  const done = completionsOf(action, evidence);
  if (done.length === 0) return false;
  if (!action.repeatable) return true;
  const last = done.reduce((m, e) => (e.occurredAt > m ? e.occurredAt : m), done[0]?.occurredAt ?? now);
  return daysBetween(last, now) < action.repeatable.cooldownDays;
}

/**
 * The evidence record that completing `action` appends, or null when it is
 * already completed. Deterministic id, so a repeated call is a no-op.
 */
export function completionRecord(action: ActionDef, evidence: readonly Evidence[], now: string): Evidence | null {
  if (isCompleted(action, evidence, now)) return null;
  const n = completionsOf(action, evidence).length;
  return {
    id: action.repeatable ? actionEvidenceId(action.id, n + 1) : actionEvidenceId(action.id),
    skillId: action.skillId,
    type: action.evidenceType,
    strength: action.strength,
    verification: "inferred",
    occurredAt: now,
    source: `action:${action.id}`,
    title: action.title,
  };
}

/** Pure, idempotent append. Returns the same array when nothing changes. */
export function completeAction(action: ActionDef, evidence: readonly Evidence[], now: string): readonly Evidence[] {
  const rec = completionRecord(action, evidence, now);
  return rec ? [...evidence, rec] : evidence;
}

export interface RankCandidate {
  id: string;
  delta: number;
  effortHours: number;
  prereqOk?: boolean;
}

export interface RankedCandidate extends RankCandidate {
  perHour: number;
}

export interface RankResult {
  ranked: RankedCandidate[];
  excluded: { id: string; reason: string }[];
}

export function rankCandidates(cands: readonly RankCandidate[], weeklyHours: number): RankResult {
  const excluded: { id: string; reason: string }[] = [];
  const ok: RankedCandidate[] = [];
  for (const c of cands) {
    if (c.prereqOk === false) excluded.push({ id: c.id, reason: `a prerequisite skill is below level ${PREREQ_MIN_LEVEL}` });
    else if (c.effortHours > weeklyHours * 2)
      excluded.push({ id: c.id, reason: `${c.effortHours} h is more than 2 weeks at ${weeklyHours} h per week` });
    else ok.push({ ...c, perHour: c.effortHours > 0 ? c.delta / c.effortHours : c.delta });
  }
  ok.sort(
    (a, b) =>
      b.perHour - a.perHour || b.delta - a.delta || a.effortHours - b.effortHours || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  return { ranked: ok, excluded };
}

export interface ActionEstimate {
  action: ActionDef;
  delta: number;
  perHour: number;
  cisAfter: number | null;
  changeNotes: string[];
}

export interface NextActionResult {
  ranked: ActionEstimate[];
  excluded: { action: ActionDef; reason: string }[];
  completed: ActionDef[];
  winner: ActionEstimate | null;
  runnerUp: ActionEstimate | null;
  why: string | null;
}

function withHypothetical(input: EngineInput, rec: Evidence): CareerModel {
  return computeModel({ ...input, evidence: [...input.evidence, rec] });
}

export function rankActions(input: EngineInput, base: CareerModel, catalog: readonly ActionDef[]): NextActionResult {
  const weekly = input.profile.weeklyHours ?? 0;
  const completed: ActionDef[] = [];
  const cands: RankCandidate[] = [];
  const estimates = new Map<string, Omit<ActionEstimate, "perHour">>();
  for (const a of catalog) {
    if (isCompleted(a, input.evidence, input.now)) {
      completed.push(a);
      continue;
    }
    const prereqOk = a.prereqSkills.every((s) => (base.levels[s]?.level ?? 0) >= PREREQ_MIN_LEVEL);
    const rec: Evidence = {
      id: `hyp_${a.id}`,
      skillId: a.skillId,
      type: a.evidenceType,
      strength: a.strength,
      verification: "inferred",
      occurredAt: input.now,
      source: `action:${a.id}`,
    };
    const after = withHypothetical(input, rec);
    const delta = round((after.cis.raw ?? 0) - (base.cis.raw ?? 0), 2);
    estimates.set(a.id, { action: a, delta, cisAfter: after.cis.value, changeNotes: [] });
    cands.push({ id: a.id, delta, effortHours: a.effortHours, prereqOk });
  }
  const { ranked, excluded } = rankCandidates(cands, weekly);
  const out: ActionEstimate[] = ranked.map((r) => {
    const est = estimates.get(r.id)!;
    return { ...est, perHour: r.perHour };
  });
  // change notes only for the top two, the rest are not displayed
  for (const e of out.slice(0, 2)) {
    const after = withHypothetical(input, {
      id: `hyp_${e.action.id}`,
      skillId: e.action.skillId,
      type: e.action.evidenceType,
      strength: e.action.strength,
      verification: "inferred",
      occurredAt: input.now,
      source: `action:${e.action.id}`,
    });
    e.changeNotes = explainChange(base.cis, after.cis);
  }
  const winner = out[0] ?? null;
  const runnerUp = out[1] ?? null;
  let why: string | null = null;
  if (winner && runnerUp) {
    why =
      winner.perHour !== runnerUp.perHour
        ? `${winner.action.title} gains ${round(winner.perHour, 2)} points per hour against ${round(runnerUp.perHour, 2)} for ${runnerUp.action.title}.`
        : winner.delta !== runnerUp.delta
          ? `Equal gain per hour; ${winner.action.title} has the larger total change (${winner.delta} vs ${runnerUp.delta}).`
          : `Equal gain per hour and total change; ${winner.action.title} takes less effort or sorts first by id.`;
  } else if (winner) {
    why = "It is the only eligible action.";
  }
  return {
    ranked: out,
    excluded: excluded.map((x) => ({ action: catalog.find((a) => a.id === x.id)!, reason: x.reason })),
    completed,
    winner,
    runnerUp,
    why,
  };
}

export interface WhatIfInput {
  skillId: string;
  type: EvidenceType;
  strength: number;
}

export interface WhatIfScenario {
  label: "low" | "high";
  factor: number;
  model: CareerModel;
  changeNotes: string[];
}

export function whatIfRecords(items: readonly WhatIfInput[], factor: number, now: string): Evidence[] {
  return items.map((it, i) => ({
    id: `whatif_${i + 1}`,
    skillId: it.skillId,
    type: it.type,
    strength: Math.max(0, Math.min(1, it.strength * factor)),
    verification: "inferred",
    occurredAt: now,
    source: `whatif:${i + 1}`,
  }));
}

/** Clones nothing it does not need: the input is never mutated. */
export function runWhatIf(input: EngineInput, base: CareerModel, items: readonly WhatIfInput[]): WhatIfScenario[] {
  return (
    [
      ["low", WHATIF_LOW_FACTOR],
      ["high", WHATIF_HIGH_FACTOR],
    ] as const
  ).map(([label, factor]) => {
    const model = computeModel({ ...input, evidence: [...input.evidence, ...whatIfRecords(items, factor, input.now)] });
    return { label, factor, model, changeNotes: explainChange(base.cis, model.cis) };
  });
}
