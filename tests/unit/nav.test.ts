import { expect, it } from "vitest";
import { READY_SLUGS } from "@/components/career/nav";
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
