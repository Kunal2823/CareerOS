export type Verification = "claimed" | "inferred" | "verified";

export type EvidenceType =
  | "project"
  | "work"
  | "internship"
  | "certification"
  | "course"
  | "competitive"
  | "communication"
  | "other";

export interface Evidence {
  id: string;
  skillId: string;
  type: EvidenceType;
  /** 0..1 */
  strength: number;
  verification: Verification;
  /** ISO date, YYYY-MM-DD */
  occurredAt: string;
  source: string;
  supersedes?: string | null;
  isTombstone?: boolean;
  /** Display only. Never a score input. */
  title?: string | null;
}

export type DropReason = "invalid" | "duplicate_id" | "future" | "superseded" | "tombstone" | "duplicate";

export interface DroppedRecord {
  id: string;
  reason: DropReason;
  detail: string;
}

export interface SkillDef {
  id: string;
  name: string;
  category: "language" | "frontend" | "backend" | "data" | "infra" | "fundamentals" | "soft";
}

export interface RoleRequirement {
  skillId: string;
  /** 0..100 */
  required: number;
  /** 0..1 */
  importance: number;
}

export interface RoleDef {
  id: string;
  name: string;
  summary: string;
  requirements: RoleRequirement[];
}

export interface ActionDef {
  id: string;
  title: string;
  description: string;
  skillId: string;
  evidenceType: EvidenceType;
  strength: number;
  effortHours: number;
  prereqSkills: string[];
  repeatable?: { cooldownDays: number };
}

export interface ProfileInput {
  headline: string | null;
  education: string | null;
  targetRoleId: string | null;
  weeklyHours: number | null;
  resumeText: string | null;
  projectCount: number;
}

export interface Snapshot {
  at: string;
  cis: number;
  engineVersion: string;
}

export const SUBSCORE_IDS = [
  "technicalDepth",
  "projectProof",
  "dsa",
  "industryReadiness",
  "communication",
  "profileStrength",
  "careerAlignment",
] as const;

export type SubscoreId = (typeof SUBSCORE_IDS)[number];

export interface Subscore {
  id: SubscoreId;
  label: string;
  weight: number;
  value: number | null;
  drivers: string[];
  missingInputs: string[];
  confidence: number;
}

export interface SkillLevel {
  skillId: string;
  level: number | null;
  confidence: number;
  evidenceCount: number;
  stalenessDays: number | null;
  stale: boolean;
  contributions: { id: string; vw: number; decay: number; c: number; ageDays: number }[];
}

export interface Gap {
  skillId: string;
  required: number;
  importance: number;
  level: number | null;
  gap: number;
  noEvidence: boolean;
  stale: boolean;
}

export interface CisResult {
  value: number | null;
  /** Unrounded value, used for deltas. */
  raw: number | null;
  confidence: number;
  displayable: boolean;
  measured: SubscoreId[];
  subscores: Record<SubscoreId, number | null>;
}
