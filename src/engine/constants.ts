import type { SubscoreId, Verification } from "./types";

export const ENGINE_VERSION = "2.1.0";
export const DEMO_NOW = "2026-10-01";

export const VERIFICATION_WEIGHT: Record<Verification, number> = {
  claimed: 0.35,
  inferred: 0.6,
  verified: 1.0,
};

export const DECAY_HALF_LIFE_DAYS = 540;
export const DECAY_FLOOR = 0.25;
export const CONTRIBUTION_CAP = 0.95;
export const STALE_AFTER_DAYS = 365;
export const DISPLAY_MIN_CONFIDENCE = 0.3;
export const PREREQ_MIN_LEVEL = 30;
export const WHATIF_LOW_FACTOR = 0.6;
export const WHATIF_HIGH_FACTOR = 1.0;

export const SUBSCORE_WEIGHTS: Record<SubscoreId, number> = {
  technicalDepth: 0.25,
  projectProof: 0.2,
  dsa: 0.15,
  industryReadiness: 0.15,
  communication: 0.1,
  profileStrength: 0.05,
  careerAlignment: 0.1,
};

export const SUBSCORE_LABELS: Record<SubscoreId, string> = {
  technicalDepth: "Technical Depth",
  projectProof: "Project Proof",
  dsa: "DSA",
  industryReadiness: "Industry Readiness",
  communication: "Communication",
  profileStrength: "Profile Strength",
  careerAlignment: "Career Alignment",
};

export const DSA_SKILL_ID = "dsa";
