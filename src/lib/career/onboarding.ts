import { z } from "zod";
import { dayMs } from "@/engine";
import { ROLES, SKILL_IDS, skillName } from "@/data/taxonomy";
import { emptyState, type CareerState } from "@/data/seed";
import { reduce, type Command } from "./reducer";

export const HOW = { course: 0.4, project: 0.6, work: 0.7, other: 0.3 } as const;
export const WHEN = { recent: 0, mid: 450, old: 1000 } as const;
export const HOW_LABEL: Record<keyof typeof HOW, string> = { course: "Course", project: "Project", work: "Job or internship", other: "Self-study" };
export const WHEN_LABEL: Record<keyof typeof WHEN, string> = { recent: "This year", mid: "1 to 2 years ago", old: "Longer ago" };

export const OnboardingSchema = z.object({
  displayName: z.string().trim().max(80),
  targetRoleId: z.enum(ROLES.map((r) => r.id) as [string, ...string[]]),
  weeklyHours: z.number().int().min(1).max(60),
  skills: z
    .array(
      z.object({
        skillId: z.enum(SKILL_IDS as [string, ...string[]]),
        how: z.enum(Object.keys(HOW) as [keyof typeof HOW, ...(keyof typeof HOW)[]]),
        when: z.enum(Object.keys(WHEN) as [keyof typeof WHEN, ...(keyof typeof WHEN)[]]),
      }),
    )
    .max(16),
  project: z
    .object({
      name: z.string().trim().min(1).max(80),
      description: z.string().trim().max(2000),
      skillIds: z.array(z.enum(SKILL_IDS as [string, ...string[]])).min(1).max(12),
    })
    .nullable(),
});

export type OnboardingInput = z.infer<typeof OnboardingSchema>;

export function minusDays(iso: string, days: number): string {
  return new Date(dayMs(iso) - days * 86_400_000).toISOString().slice(0, 10);
}

/** Onboarding is nothing but ordinary commands, so it changes the model exactly as later edits would. */
export function onboardingCommands(input: OnboardingInput, now: string): Command[] {
  const cmds: Command[] = [
    { kind: "setProfile", data: { displayName: input.displayName, targetRoleId: input.targetRoleId, weeklyHours: input.weeklyHours } },
  ];
  for (const s of input.skills) {
    cmds.push({
      kind: "addEvidence",
      data: {
        skillId: s.skillId,
        type: s.how === "work" ? "work" : s.how === "other" ? "other" : s.how,
        strength: HOW[s.how],
        occurredAt: minusDays(now, WHEN[s.when]),
        title: `${skillName(s.skillId)}: ${HOW_LABEL[s.how].toLowerCase()}, ${WHEN_LABEL[s.when].toLowerCase()}`,
      },
    });
  }
  if (input.project) {
    const p = input.project;
    cmds.push({ kind: "upsertProject", data: { id: null, name: p.name, description: p.description || null, url: null, skillIds: p.skillIds } });
    for (const skillId of p.skillIds) {
      cmds.push({ kind: "addEvidence", data: { skillId, type: "project", strength: 0.6, occurredAt: now, title: p.name } });
    }
  }
  return cmds;
}

export function previewState(input: OnboardingInput, now: string): CareerState {
  let n = 0;
  return onboardingCommands(input, now).reduce((s, c) => reduce(s, c, { now, newId: (p) => `${p}_preview${++n}` }), emptyState(input.displayName));
}
