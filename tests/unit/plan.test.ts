import { expect, it } from "vitest";
import { DEMO_NOW } from "@/engine";
import { seedState } from "@/data/seed";
import { planRoadmap } from "@/lib/career/plan";

it("roadmap fits the horizon, never repeats an action and does not touch state", () => {
  const s = seedState();
  const before = JSON.stringify(s);
  const plan = planRoadmap(s, DEMO_NOW, 6);
  expect(plan.steps.length).toBeGreaterThan(0);
  const hours = plan.steps.reduce((h, x) => h + x.action.effortHours, 0);
  expect(hours).toBeLessThanOrEqual(6 * (s.profile.weeklyHours ?? 0));
  expect(new Set(plan.steps.map((x) => x.action.id)).size).toBe(plan.steps.length);
  expect(JSON.stringify(s)).toBe(before);
});

it("no weekly hours, no plan", () => {
  const s = seedState();
  s.profile.weeklyHours = null;
  expect(planRoadmap(s, DEMO_NOW).steps).toEqual([]);
});
