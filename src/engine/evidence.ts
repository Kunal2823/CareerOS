import { CONTRIBUTION_CAP, DECAY_FLOOR, DECAY_HALF_LIFE_DAYS, STALE_AFTER_DAYS, VERIFICATION_WEIGHT } from "./constants";
import { dayMs, daysBetween, isValidDate, noisyOr } from "./math";
import type { DroppedRecord, Evidence, SkillLevel } from "./types";

const TYPES = new Set(["project", "work", "internship", "certification", "course", "competitive", "communication", "other"]);
const VERIFICATIONS = new Set(["claimed", "inferred", "verified"]);

export function vw(e: Evidence): number {
  return VERIFICATION_WEIGHT[e.verification];
}

export function decayFor(ageDays: number): number {
  return Math.max(DECAY_FLOOR, 0.5 ** (Math.max(0, ageDays) / DECAY_HALF_LIFE_DAYS));
}

export function contribution(e: Evidence, now: string) {
  const ageDays = daysBetween(e.occurredAt, now);
  const decay = decayFor(ageDays);
  const w = vw(e);
  return { id: e.id, vw: w, decay, ageDays, c: Math.min(CONTRIBUTION_CAP, e.strength * w * decay) };
}

function validity(e: Evidence): string | null {
  if (!e || typeof e.id !== "string" || e.id.trim() === "") return "missing id";
  if (typeof e.skillId !== "string" || e.skillId.trim() === "") return "missing skill";
  if (!TYPES.has(e.type)) return "unknown type";
  if (!VERIFICATIONS.has(e.verification)) return "unknown verification";
  if (typeof e.strength !== "number" || !Number.isFinite(e.strength) || e.strength < 0 || e.strength > 1)
    return "strength outside 0 to 1";
  if (!isValidDate(e.occurredAt)) return "invalid date";
  if (typeof e.source !== "string" || e.source.trim() === "") return "missing source";
  return null;
}

/** Deterministic total order used for tie breaks, independent of input order. */
function canonical(e: Evidence): string {
  return JSON.stringify([e.id, e.skillId, e.type, e.strength, e.verification, e.occurredAt, e.source, e.supersedes ?? "", !!e.isTombstone]);
}

export interface ActiveEvidenceResult {
  active: Evidence[];
  dropped: DroppedRecord[];
}

/**
 * Active evidence per ENGINE_SPEC v2.1.0: future, supersession (simultaneous),
 * tombstones, then deduplication by skillId|type|source|occurredAt.
 * Validation and duplicate-id handling run first and are reported as drops.
 */
export function activeEvidence(records: readonly Evidence[], now: string): ActiveEvidenceResult {
  const dropped: DroppedRecord[] = [];
  const nowMs = dayMs(now);

  // 0. validation and duplicate ids
  const valid: Evidence[] = [];
  for (const e of records) {
    const why = validity(e);
    if (why) dropped.push({ id: String(e?.id ?? "?"), reason: "invalid", detail: why });
    else valid.push(e);
  }
  const byId = new Map<string, Evidence>();
  for (const e of [...valid].sort((a, b) => (canonical(a) < canonical(b) ? -1 : 1))) {
    const prev = byId.get(e.id);
    if (!prev) byId.set(e.id, e);
    else dropped.push({ id: e.id, reason: "duplicate_id", detail: "another record has the same id" });
  }
  let list = [...byId.values()];

  // 1. future-dated
  list = list.filter((e) => {
    if (dayMs(e.occurredAt) > nowMs) {
      dropped.push({ id: e.id, reason: "future", detail: `dated ${e.occurredAt}, after ${now}` });
      return false;
    }
    return true;
  });

  // 2. supersession, simultaneous
  const superseded = new Map<string, string>();
  for (const e of list) {
    if (e.supersedes && e.supersedes !== e.id) superseded.set(e.supersedes, e.id);
  }
  list = list.filter((e) => {
    const by = superseded.get(e.id);
    if (by !== undefined) {
      dropped.push({ id: e.id, reason: "superseded", detail: `superseded by ${by}` });
      return false;
    }
    return true;
  });

  // 3. tombstones
  list = list.filter((e) => {
    if (e.isTombstone) {
      dropped.push({ id: e.id, reason: "tombstone", detail: e.supersedes ? `removes ${e.supersedes}` : "deletion marker" });
      return false;
    }
    return true;
  });

  // 4. deduplication, ignoring id
  const groups = new Map<string, Evidence[]>();
  for (const e of list) {
    const key = `${e.skillId}|${e.type}|${e.source}|${e.occurredAt}`;
    const g = groups.get(key);
    if (g) g.push(e);
    else groups.set(key, [e]);
  }
  const active: Evidence[] = [];
  for (const g of groups.values()) {
    g.sort((a, b) => {
      const d = b.strength * vw(b) - a.strength * vw(a);
      if (d !== 0) return d;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    const [keep, ...rest] = g;
    if (keep) active.push(keep);
    for (const r of rest) dropped.push({ id: r.id, reason: "duplicate", detail: `duplicate of ${keep?.id}` });
  }
  active.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  dropped.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : a.reason < b.reason ? -1 : 1));
  return { active, dropped };
}

/** Level and confidence for one skill from already-active evidence. */
export function skillLevelFromActive(skillId: string, active: readonly Evidence[], now: string): SkillLevel {
  const mine = active.filter((e) => e.skillId === skillId);
  if (mine.length === 0) {
    return { skillId, level: null, confidence: 0, evidenceCount: 0, stalenessDays: null, stale: false, contributions: [] };
  }
  const contributions = mine.map((e) => contribution(e, now));
  const level = noisyOr(contributions.map((c) => c.c));
  const confidence = Math.min(1, contributions.reduce((s, c) => s + c.vw * c.decay, 0) / 2);
  const stalenessDays = Math.min(...contributions.map((c) => c.ageDays));
  return {
    skillId,
    level,
    confidence,
    evidenceCount: mine.length,
    stalenessDays,
    stale: stalenessDays > STALE_AFTER_DAYS,
    contributions,
  };
}

export function skillLevels(skillIds: readonly string[], active: readonly Evidence[], now: string): Record<string, SkillLevel> {
  const ids = new Set([...skillIds, ...active.map((e) => e.skillId)]);
  const out: Record<string, SkillLevel> = {};
  for (const id of [...ids].sort()) out[id] = skillLevelFromActive(id, active, now);
  return out;
}
