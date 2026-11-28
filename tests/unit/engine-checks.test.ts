import { expect, it } from "vitest";
import { runEngineChecks } from "@/data/engine-checks";

it("in-browser engine checks all pass and cover F1 to F20", () => {
  const r = runEngineChecks();
  expect(r.map((c) => c.id)).toEqual(Array.from({ length: 20 }, (_, i) => `F${i + 1}`));
  for (const c of r) expect(c.actual, c.id).toBe(c.expected);
});
