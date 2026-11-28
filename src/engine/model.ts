import { ENGINE_VERSION } from "./constants";
import { activeEvidence, skillLevels } from "./evidence";
import { combineSubscores, computeGaps, computeSubscores } from "./score";
import type { CisResult, DroppedRecord, Evidence, Gap, ProfileInput, RoleDef, SkillDef, SkillLevel, Subscore, SubscoreId } from "./types";

export interface EngineInput {
  now: string;
  evidence: readonly Evidence[];
  profile: ProfileInput;
  roles: readonly RoleDef[];
  skills: readonly SkillDef[];
}

export interface CareerModel {
  engineVersion: string;
  now: string;
  role: RoleDef | null;
  active: Evidence[];
  dropped: DroppedRecord[];
  levels: Record<string, SkillLevel>;
  subscores: Record<SubscoreId, Subscore>;
  cis: CisResult;
  gaps: Gap[];
}

export function findRole(roles: readonly RoleDef[], id: string | null): RoleDef | null {
  return roles.find((r) => r.id === id) ?? null;
}

/** The single entry point: evidence and profile in, every derived number out. */
export function computeModel(input: EngineInput): CareerModel {
  const role = findRole(input.roles, input.profile.targetRoleId);
  const { active, dropped } = activeEvidence(input.evidence, input.now);
  const levels = skillLevels(
    input.skills.map((s) => s.id),
    active,
    input.now,
  );
  const subscores = computeSubscores(role, levels, active, input.profile, input.now);
  const values = Object.fromEntries(Object.entries(subscores).map(([k, s]) => [k, s.value])) as Record<SubscoreId, number | null>;
  const cis = combineSubscores(values);
  const gaps = role ? computeGaps(role, levels) : [];
  return { engineVersion: ENGINE_VERSION, now: input.now, role, active, dropped, levels, subscores, cis, gaps };
}
