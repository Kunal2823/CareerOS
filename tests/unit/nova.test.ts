import { expect, it } from "vitest";
import { computeModel, DEMO_NOW } from "@/engine";
import { emptyState, seedState } from "@/data/seed";
import { answer, classify, SUGGESTIONS } from "@/lib/career/nova";
import { engineInput } from "@/lib/career/reducer";

it("covers at least 10 distinct intents through the suggestions", () => {
  const intents = new Set(SUGGESTIONS.map(classify));
  expect(intents.size).toBeGreaterThanOrEqual(10);
  expect(intents.has("help")).toBe(false);
});

it("quotes engine numbers, never NaN, never mutates state", () => {
  const s = seedState();
  const before = JSON.stringify(s);
  const m = computeModel(engineInput(s, DEMO_NOW));
  for (const q of [...SUGGESTIONS, "hello", "why not the multi region thing", "fit for Orchid Ledger", "verified?", "trend"]) {
    const a = answer(q, s, DEMO_NOW);
    expect(a.lines.length).toBeGreaterThan(0);
    expect(a.lines.join(" ")).not.toMatch(/NaN|undefined/);
  }
  expect(answer("What is my score?", s, DEMO_NOW).lines[0]).toContain(String(m.cis.value));
  expect(JSON.stringify(s)).toBe(before);
});

it("handles an empty profile", () => {
  const s = emptyState();
  for (const q of SUGGESTIONS) expect(answer(q, s, DEMO_NOW).lines.join(" ")).not.toMatch(/NaN|undefined/);
});
