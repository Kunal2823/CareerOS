import { z } from "zod";
import {
  completeAction as appendCompletion,
  computeModel,
  ENGINE_VERSION,
  isValidDate,
  type CareerModel,
  type Evidence,
  type EngineInput,
} from "@/engine";
import { ACTIONS, ROLES, SKILL_IDS, SKILLS } from "@/data/taxonomy";
import { SAMPLE_JOBS } from "@/data/jobs";
import { STAGES, type CareerState } from "@/data/seed";

const USER_TYPES = ["project", "work", "internship", "certification", "course", "competitive", "communication", "other"] as const;

const date = z.string().refine(isValidDate, "Use a real date, YYYY-MM-DD");
const text = (max: number) => z.string().trim().max(max);
const skillId = z.enum(SKILL_IDS as [string, ...string[]]);

const evidenceFields = z.object({
  skillId,
  type: z.enum(USER_TYPES),
  strength: z.number().finite().min(0.05).max(1),
  occurredAt: date,
  title: text(140).min(1, "Add a short title"),
});

/** Every change to career data goes through one of these. Validated on the client and again on the server. */
export const CommandSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("addEvidence"), data: evidenceFields }),
  z.object({ kind: z.literal("editEvidence"), targetId: z.string().min(1), data: evidenceFields }),
  z.object({ kind: z.literal("removeEvidence"), targetId: z.string().min(1) }),
  z.object({ kind: z.literal("completeAction"), actionId: z.string().min(1) }),
  z.object({
    kind: z.literal("setProfile"),
    data: z
      .object({
        displayName: text(80),
        headline: text(140).nullable(),
        education: text(140).nullable(),
        targetRoleId: z.enum(ROLES.map((r) => r.id) as [string, ...string[]]).nullable(),
        weeklyHours: z.number().int().min(1).max(60).nullable(),
      })
      .partial(),
  }),
  z.object({
    kind: z.literal("upsertProject"),
    data: z.object({
      id: z.string().min(1).nullable(),
      name: text(80).min(1, "Name the project"),
      description: text(2000).nullable(),
      url: z.url({ protocol: /^https?$/, error: "Use an http or https link" }).max(300).nullable().or(z.literal("").transform(() => null)),
      skillIds: z.array(skillId).max(12),
    }),
  }),
  z.object({ kind: z.literal("removeProject"), id: z.string().min(1) }),
  z.object({ kind: z.literal("saveResume"), text: z.string().max(20000) }),
  z.object({ kind: z.literal("toggleSavedJob"), jobId: z.string().min(1) }),
  z.object({
    kind: z.literal("upsertApplication"),
    data: z.object({
      jobId: z.string().min(1),
      stage: z.enum(STAGES),
      notes: text(2000),
      reminderAt: date.nullable(),
    }),
  }),
  z.object({ kind: z.literal("removeApplication"), jobId: z.string().min(1) }),
]);

export type Command = z.infer<typeof CommandSchema>;

export interface ReduceContext {
  now: string;
  newId: (prefix: string) => string;
}

export class CommandError extends Error {}

function snapshotAfter(state: CareerState, now: string): CareerState {
  const m = modelOf(state, now);
  if (m.cis.value === null) return state;
  return { ...state, snapshots: [...state.snapshots, { at: now, cis: m.cis.value, engineVersion: ENGINE_VERSION }] };
}

/** Pure. Returns the same object when the command changes nothing (for example a repeated completion). */
export function reduce(state: CareerState, cmd: Command, ctx: ReduceContext): CareerState {
  switch (cmd.kind) {
    case "addEvidence": {
      const id = ctx.newId("ev");
      const rec: Evidence = { id, ...cmd.data, verification: "claimed", source: `user:${id}` };
      return { ...state, evidence: [...state.evidence, rec] };
    }
    case "editEvidence": {
      const target = state.evidence.find((e) => e.id === cmd.targetId);
      if (!target) throw new CommandError("That evidence record no longer exists.");
      if (target.verification !== "claimed") throw new CommandError("Only evidence you added yourself can be edited.");
      const id = ctx.newId("ev");
      const rec: Evidence = { id, ...cmd.data, verification: "claimed", source: `user:${id}`, supersedes: target.id };
      return { ...state, evidence: [...state.evidence, rec] };
    }
    case "removeEvidence": {
      const target = state.evidence.find((e) => e.id === cmd.targetId);
      if (!target) throw new CommandError("That evidence record no longer exists.");
      const id = ctx.newId("ev");
      const tomb: Evidence = {
        id,
        skillId: target.skillId,
        type: target.type,
        strength: 0,
        verification: "claimed",
        occurredAt: ctx.now,
        source: `user:${id}`,
        supersedes: target.id,
        isTombstone: true,
        title: `Removed: ${target.title ?? target.id}`,
      };
      return { ...state, evidence: [...state.evidence, tomb] };
    }
    case "completeAction": {
      const action = ACTIONS.find((a) => a.id === cmd.actionId);
      if (!action) throw new CommandError("Unknown action.");
      const next = appendCompletion(action, state.evidence, ctx.now);
      if (next === state.evidence) return state;
      return snapshotAfter({ ...state, evidence: [...next] }, ctx.now);
    }
    case "setProfile":
      return { ...state, profile: { ...state.profile, ...cmd.data } };
    case "upsertProject": {
      const { id, ...rest } = cmd.data;
      if (id) {
        if (!state.projects.some((p) => p.id === id)) throw new CommandError("That project no longer exists.");
        return { ...state, projects: state.projects.map((p) => (p.id === id ? { id, ...rest } : p)) };
      }
      return { ...state, projects: [...state.projects, { id: ctx.newId("prj"), ...rest }] };
    }
    case "removeProject":
      return { ...state, projects: state.projects.filter((p) => p.id !== cmd.id) };
    case "saveResume": {
      const text = cmd.text.trim();
      const latest = state.resumeVersions[state.resumeVersions.length - 1];
      const versions = latest?.text === text || !text ? state.resumeVersions : [...state.resumeVersions, { id: ctx.newId("rv"), createdAt: ctx.now, text }];
      return { ...state, profile: { ...state.profile, resumeText: text || null }, resumeVersions: versions };
    }
    case "toggleSavedJob": {
      if (!SAMPLE_JOBS.some((j) => j.id === cmd.jobId)) throw new CommandError("Unknown job.");
      const saved = state.savedJobIds.includes(cmd.jobId);
      return { ...state, savedJobIds: saved ? state.savedJobIds.filter((j) => j !== cmd.jobId) : [...state.savedJobIds, cmd.jobId] };
    }
    case "upsertApplication": {
      if (!SAMPLE_JOBS.some((j) => j.id === cmd.data.jobId)) throw new CommandError("Unknown job.");
      const existing = state.applications.find((a) => a.jobId === cmd.data.jobId);
      if (existing) return { ...state, applications: state.applications.map((a) => (a.jobId === cmd.data.jobId ? { ...a, ...cmd.data } : a)) };
      return { ...state, applications: [...state.applications, { id: ctx.newId("app"), ...cmd.data }] };
    }
    case "removeApplication":
      return { ...state, applications: state.applications.filter((a) => a.jobId !== cmd.jobId) };
  }
}

export function engineInput(state: CareerState, now: string): EngineInput {
  return {
    now,
    evidence: state.evidence,
    profile: {
      headline: state.profile.headline,
      education: state.profile.education,
      targetRoleId: state.profile.targetRoleId,
      weeklyHours: state.profile.weeklyHours,
      resumeText: state.profile.resumeText,
      projectCount: state.projects.length,
    },
    roles: ROLES,
    skills: SKILLS,
  };
}

export function modelOf(state: CareerState, now: string): CareerModel {
  return computeModel(engineInput(state, now));
}

/** Deterministic ids for the in-browser demo: same commands, same ids, never reused. */
export function demoIdFactory(state: CareerState): (prefix: string) => string {
  const ids = [...state.evidence, ...state.projects, ...state.resumeVersions, ...state.applications].map((x) => x.id);
  let n = ids.reduce((m, id) => Math.max(m, Number(/_d(\d+)$/.exec(id)?.[1] ?? 0)), 0);
  return (prefix) => `${prefix}_d${++n}`;
}
