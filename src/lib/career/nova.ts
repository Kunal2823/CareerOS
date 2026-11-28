/**
 * NOVA: a deterministic, rule-based assistant. It matches keywords to a fixed
 * set of intents and answers by quoting engine output. It never invents a
 * number and never changes data. Not a language model.
 */
import { computeModel, jobFit, momentum, rankActions, resumeSignal, round, runWhatIf, SUBSCORE_IDS, type CareerModel } from "@/engine";
import { ACTIONS, ROLES, SKILLS, skillName } from "@/data/taxonomy";
import { SAMPLE_JOBS } from "@/data/jobs";
import type { CareerState } from "@/data/seed";
import { engineInput } from "./reducer";
import { planRoadmap } from "./plan";

export type Intent =
  | "score"
  | "gaps"
  | "next"
  | "whyNot"
  | "compareRoles"
  | "jobFit"
  | "resume"
  | "weeklyPlan"
  | "whatIf"
  | "staleness"
  | "verification"
  | "momentum"
  | "help";

export interface NovaAnswer {
  intent: Intent;
  lines: string[];
  link?: { slug: string; label: string };
}

export const SUGGESTIONS = [
  "What is my score?",
  "What are my biggest gaps?",
  "What should I do next?",
  "Why not finish the cloud course?",
  "Compare roles",
  "Which sample job fits me best?",
  "How is my resume?",
  "Plan my week",
  "What if I add an AWS project?",
  "Which skills are stale?",
];

const l10 = (v: number | null | undefined) => (v === null || v === undefined ? "unknown" : round(v / 10, 1).toFixed(1));
const f1 = (v: number | null | undefined) => (v === null || v === undefined ? "unknown" : round(v, 1).toFixed(1));
const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));

function findSkill(t: string): string | null {
  const hit = [...SKILLS].sort((a, b) => b.name.length - a.name.length).find((s) => t.includes(s.name.toLowerCase()) || t.includes(s.id));
  if (hit) return hit.id;
  if (has(t, "design doc")) return "system-design";
  if (has(t, "node")) return "nodejs";
  if (has(t, "postgres", "sql")) return "postgresql";
  if (has(t, "algorithm", "leetcode")) return "dsa";
  if (has(t, "talk", "present")) return "communication";
  return null;
}

function findAction(t: string) {
  const words = t.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  let best: { a: (typeof ACTIONS)[number]; n: number } | null = null;
  for (const a of ACTIONS) {
    const title = a.title.toLowerCase();
    const n = words.filter((w) => title.includes(w)).length;
    if (n > 0 && (!best || n > best.n)) best = { a, n };
  }
  if (best) return best.a;
  const skill = findSkill(t);
  return skill ? (ACTIONS.find((a) => a.skillId === skill) ?? null) : null;
}

export function classify(q: string): Intent {
  const t = q.toLowerCase();
  if (has(t, "what if", "what-if", "suppose", "hypothetical")) return "whatIf";
  if (has(t, "why not", "why isn", "why is it not", "why don")) return "whyNot";
  if (has(t, "compare", "which role", "switch role", "other role")) return "compareRoles";
  if (has(t, "job", "fit", "listing")) return "jobFit";
  if (has(t, "resume", "cv")) return "resume";
  if (has(t, "week", "plan", "schedule", "roadmap")) return "weeklyPlan";
  if (has(t, "stale", "outdated", "old evidence", "decay")) return "staleness";
  if (has(t, "verif", "claimed", "inferred")) return "verification";
  if (has(t, "trend", "momentum", "progress", "history")) return "momentum";
  if (has(t, "gap", "missing", "weak", "lacking")) return "gaps";
  if (has(t, "next", "should i do", "action", "improve", "recommend")) return "next";
  if (has(t, "score", "cis", "coverage", "rating")) return "score";
  return "help";
}

export function answer(q: string, state: CareerState, now: string, model?: CareerModel): NovaAnswer {
  const t = q.toLowerCase().trim();
  const input = engineInput(state, now);
  const m = model ?? computeModel(input);
  const intent = classify(t);

  switch (intent) {
    case "score": {
      const measured = SUBSCORE_IDS.filter((id) => m.subscores[id].value !== null);
      const top = [...measured].sort((a, b) => (m.subscores[b].value ?? 0) * m.subscores[b].weight - (m.subscores[a].value ?? 0) * m.subscores[a].weight)[0];
      const lines = m.cis.displayable
        ? [`Your Career Intelligence Score is ${m.cis.value} out of 1000, with coverage ${m.cis.confidence.toFixed(2)}.`]
        : [`There is not enough evidence to show a score yet: coverage is ${m.cis.confidence.toFixed(2)} and 0.30 is needed.`];
      if (top) lines.push(`The largest weighted contribution is ${m.subscores[top].label} at ${f1(m.subscores[top].value)}.`);
      const unmeasured = SUBSCORE_IDS.filter((id) => m.subscores[id].value === null).map((id) => m.subscores[id].label);
      if (unmeasured.length) lines.push(`Not measured yet: ${unmeasured.join(", ")}.`);
      return { intent, lines, link: { slug: "scores", label: "Open the score breakdown" } };
    }
    case "gaps": {
      if (!m.role) return { intent, lines: ["You have no target role, so there are no gaps to measure. Choose one on the Role and gaps page."], link: { slug: "gaps", label: "Choose a role" } };
      const gs = m.gaps.filter((g) => g.gap > 0).slice(0, 3);
      if (!gs.length) return { intent, lines: [`You meet every requirement for ${m.role.name}.`] };
      return {
        intent,
        lines: [
          `Largest gaps for ${m.role.name}:`,
          ...gs.map((g) => `${skillName(g.skillId)}: level ${g.noEvidence ? "unknown (no evidence)" : l10(g.level)} of 10 against ${l10(g.required)}, weighted gap ${l10(g.gap)}${g.stale ? ", evidence is stale" : ""}.`),
        ],
        link: { slug: "gaps", label: "See all gaps" },
      };
    }
    case "next": {
      const r = rankActions(input, m, ACTIONS);
      if (!r.winner) return { intent, lines: [state.profile.weeklyHours ? "No catalog action is eligible right now." : "Set your weekly hours first so actions can be sized to your time."] };
      const lines = [`Estimate: ${r.winner.action.title}. ${r.winner.delta >= 0 ? "+" : ""}${r.winner.delta.toFixed(2)} points for ${r.winner.action.effortHours} hours, ${r.winner.perHour.toFixed(2)} per hour.`];
      if (r.why) lines.push(r.why);
      return { intent, lines, link: { slug: "next", label: "Open next action" } };
    }
    case "whyNot": {
      const a = findAction(t);
      if (!a) return { intent, lines: ["I could not tell which action you mean. Name a skill or part of an action title, for example: why not the cloud course?"] };
      const r = rankActions(input, m, ACTIONS);
      if (r.completed.some((c) => c.id === a.id)) return { intent, lines: [`${a.title} is already completed, so it is no longer ranked.`] };
      const ex = r.excluded.find((x) => x.action.id === a.id);
      if (ex) return { intent, lines: [`${a.title} is not eligible: ${ex.reason}.`] };
      const idx = r.ranked.findIndex((x) => x.action.id === a.id);
      const e = r.ranked[idx];
      if (!e || !r.winner) return { intent, lines: [`${a.title} is not in the ranking.`] };
      if (idx === 0) return { intent, lines: [`${a.title} is already the top-ranked action.`] };
      return {
        intent,
        lines: [
          `${a.title} ranks ${idx + 1} of ${r.ranked.length}: estimate ${e.delta >= 0 ? "+" : ""}${e.delta.toFixed(2)} points in ${a.effortHours} h, ${e.perHour.toFixed(2)} per hour.`,
          `${r.winner.action.title} ranks first at ${r.winner.perHour.toFixed(2)} per hour.`,
        ],
        link: { slug: "next", label: "See the full ranking" },
      };
    }
    case "compareRoles": {
      const rows = ROLES.map((role) => {
        const rm = computeModel({ ...input, profile: { ...input.profile, targetRoleId: role.id } });
        return { role, cis: rm.cis, gap: rm.gaps.reduce((s, g) => s + g.gap, 0), align: rm.subscores.careerAlignment.value };
      });
      return {
        intent,
        lines: rows.map((r) => `${r.role.name}: score ${r.cis.displayable ? r.cis.value : "not shown"}, alignment ${f1(r.align)}, total weighted gap ${round(r.gap, 2).toFixed(2)}.`),
        link: { slug: "gaps", label: "Compare on the Role and gaps page" },
      };
    }
    case "jobFit": {
      const named = SAMPLE_JOBS.find((j) => t.includes(j.company.toLowerCase()) || t.includes(j.title.toLowerCase()));
      if (named) {
        const fit = jobFit(named.requirements, m.levels);
        return {
          intent,
          lines: [
            `${named.title} at ${named.company} (sample): fit ${f1(fit.fit)}.`,
            ...fit.breakdown.map((b) => `${skillName(b.skillId)}: ${b.level === null ? "no evidence" : l10(b.level)} of ${l10(b.required)}.`),
          ],
          link: { slug: "jobs", label: "Open sample jobs" },
        };
      }
      const top = SAMPLE_JOBS.map((j) => ({ j, fit: jobFit(j.requirements, m.levels).fit }))
        .sort((a, b) => b.fit - a.fit)
        .slice(0, 3);
      return { intent, lines: ["Best fits among the sample jobs (not live listings):", ...top.map((x) => `${x.j.title}, ${x.j.company}: fit ${f1(x.fit)}.`)], link: { slug: "jobs", label: "Open sample jobs" } };
    }
    case "resume": {
      const text = state.profile.resumeText ?? "";
      if (!text.trim()) return { intent, lines: ["You have not pasted a resume yet. Paste it as plain text on the Resume page."], link: { slug: "resume", label: "Open resume" } };
      const sig = resumeSignal(text, SKILLS, m);
      const weakest = [...sig.factors].sort((a, b) => a.value / a.max - b.value / b.max)[0]!;
      return { intent, lines: [`Resume signal ${f1(sig.value)} of 100, confidence ${sig.confidence.toFixed(2)}.`, `Weakest factor: ${weakest.label}, ${weakest.note}.`], link: { slug: "resume", label: "Open resume" } };
    }
    case "weeklyPlan": {
      const plan = planRoadmap(state, now, 6);
      if (!plan.weekly) return { intent, lines: ["Set your weekly hours on the Profile page first."], link: { slug: "profile", label: "Open profile" } };
      const wk = plan.steps.filter((s) => s.week === 1);
      if (!wk.length) return { intent, lines: ["Nothing eligible to plan this week."] };
      return { intent, lines: [`This week, ${plan.weekly} h available (estimate):`, ...wk.map((s, i) => `${i + 1}. ${s.action.title}, ${s.action.effortHours} h.`)], link: { slug: "roadmap", label: "Open the roadmap" } };
    }
    case "whatIf": {
      const skill = findSkill(t) ?? m.gaps[0]?.skillId ?? "aws";
      const [low, high] = runWhatIf(input, m, [{ skillId: skill, type: "project", strength: 0.7 }]);
      return {
        intent,
        lines: [
          `Hypothetical: one ${skillName(skill)} project, strength 0.70, inferred, dated ${now}. Nothing is saved.`,
          `${skillName(skill)} level ${l10(m.levels[skill]?.level)} becomes ${l10(low!.model.levels[skill]?.level)} (low case) to ${l10(high!.model.levels[skill]?.level)} (high case).`,
          `Score ${m.cis.value ?? "not shown"} becomes ${low!.model.cis.value ?? "not shown"} to ${high!.model.cis.value ?? "not shown"}.`,
          ...high!.changeNotes.slice(0, 2),
        ],
        link: { slug: "what-if", label: "Try your own what-if" },
      };
    }
    case "staleness": {
      const stale = Object.values(m.levels).filter((l) => l.stale);
      if (!stale.length) return { intent, lines: ["No skill is stale. Every skill with evidence has a record from the last 365 days."] };
      return { intent, lines: ["Skills whose newest evidence is over 365 days old:", ...stale.map((l) => `${skillName(l.skillId)}: newest record ${l.stalenessDays} days ago, level ${l10(l.level)}.`)], link: { slug: "skills", label: "Open skills and evidence" } };
    }
    case "verification": {
      const count = (v: string) => m.active.filter((e) => e.verification === v).length;
      return {
        intent,
        lines: [
          `Active records: ${count("verified")} verified (weight 1.00), ${count("inferred")} inferred (0.60), ${count("claimed")} claimed (0.35).`,
          "Records you add are claimed. Completing an in-app action adds an inferred record. Only sample records are verified; no control lets you mark your own work as verified.",
        ],
      };
    }
    case "momentum": {
      const mo = momentum(state.snapshots);
      if (!mo.hasTrend) return { intent, lines: ["No trend yet. A snapshot is saved each time you complete an action, and a trend needs two."], link: { slug: "insights", label: "Open insights" } };
      return { intent, lines: [`From ${mo.first!.cis} on ${mo.first!.at} to ${mo.last!.cis} on ${mo.last!.at}, ${mo.change! >= 0 ? "+" : ""}${mo.change} over ${mo.points.length} snapshots.`], link: { slug: "insights", label: "Open insights" } };
    }
    case "help":
      return {
        intent,
        lines: [
          "I am NOVA, a rule-based assistant. I answer from your computed numbers and do not change your data.",
          "Ask about: your score, gaps, next action, why not a specific action, comparing roles, job fit, your resume, a weekly plan, a what-if, stale skills, verification, or your trend.",
        ],
      };
  }
}
