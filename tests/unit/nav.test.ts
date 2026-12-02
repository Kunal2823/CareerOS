import { expect, it } from "vitest";
import { GROUPS, READY_SLUGS, groupOf, groupsFor } from "@/components/career/nav";
import { VIEW_SLUGS } from "@/components/career/Sections";

it("every listed section has a view and every view is listed", () => {
  expect([...READY_SLUGS].sort()).toEqual([...VIEW_SLUGS].sort());
});

it("project links must be http or https", async () => {
  const { CommandSchema } = await import("@/lib/career/reducer");
  const base = { kind: "upsertProject", data: { id: null, name: "x", description: null, skillIds: [] } };
  expect(CommandSchema.safeParse({ ...base, data: { ...base.data, url: "javascript:alert(1)" } }).success).toBe(false);
  expect(CommandSchema.safeParse({ ...base, data: { ...base.data, url: "https://example.com" } }).success).toBe(true);
});

it("every ready page belongs to exactly one group", () => {
  const all = GROUPS.flatMap((g) => g.slugs);
  expect([...all].sort()).toEqual([...READY_SLUGS].sort());
  expect(new Set(all).size).toBe(all.length);
});

it("the primary sidebar has exactly five destinations and Advanced is separate", () => {
  for (const mode of ["demo", "account"] as const) {
    const groups = groupsFor(mode);
    expect(groups.filter((g) => !g.advanced).map((g) => g.label)).toEqual(["Home", "My proof", "My goal", "Plan", "Ask NOVA"]);
    expect(groups.filter((g) => g.advanced)).toHaveLength(1);
  }
});

it("mode-only pages land in Advanced and old pages keep a group", () => {
  expect(groupOf("demo", "checks")?.id).toBe("advanced");
  expect(groupOf("account", "checks")).toBeUndefined();
  expect(groupOf("account", "settings")?.id).toBe("advanced");
  expect(groupOf("demo", "settings")).toBeUndefined();
  expect(groupOf("demo", "next")?.id).toBe("plan");
  expect(groupOf("demo", "resume")?.id).toBe("proof");
});
