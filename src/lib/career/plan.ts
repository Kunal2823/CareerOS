import { completionRecord, computeModel, rankActions, round, type ActionDef } from "@/engine";
import { ACTIONS } from "@/data/taxonomy";
import type { CareerState } from "@/data/seed";
import { engineInput } from "./reducer";

export interface PlanStep {
  action: ActionDef;
  week: number;
  startHour: number;
  delta: number;
  cisAfter: number | null;
}

export interface Plan {
  weekly: number;
  steps: PlanStep[];
  cisStart: number | null;
  cisEnd: number | null;
}

/**
 * Greedy roadmap: take the top-ranked action, assume it is done (hypothetical
 * inferred record), re-rank, repeat until the horizon is full. Estimates only.
 */
export function planRoadmap(state: CareerState, now: string, weeks = 6): Plan {
  const weekly = state.profile.weeklyHours ?? 0;
  const base = engineInput(state, now);
  const start = computeModel(base);
  const steps: PlanStep[] = [];
  if (!weekly) return { weekly, steps, cisStart: start.cis.value, cisEnd: start.cis.value };
  let evidence = [...base.evidence];
  let hours = 0;
  let model = start;
  for (let guard = 0; guard < ACTIONS.length; guard++) {
    const r = rankActions({ ...base, evidence }, model, ACTIONS);
    const next = r.winner;
    if (!next || hours + next.action.effortHours > weekly * weeks) break;
    const rec = completionRecord(next.action, evidence, now);
    if (!rec) break;
    evidence = [...evidence, rec];
    const after = computeModel({ ...base, evidence });
    steps.push({ action: next.action, week: Math.floor(hours / weekly) + 1, startHour: hours, delta: round((after.cis.raw ?? 0) - (model.cis.raw ?? 0), 2), cisAfter: after.cis.value });
    hours += next.action.effortHours;
    model = after;
  }
  return { weekly, steps, cisStart: start.cis.value, cisEnd: model.cis.value };
}
