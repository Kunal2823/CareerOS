import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function run(content: string, name = "x.tsx") {
  const dir = mkdtempSync(join(tmpdir(), "banned-"));
  writeFileSync(join(dir, name), content);
  return spawnSync("node", ["scripts/check-banned.mjs", dir], { encoding: "utf8" });
}

describe("check-banned", () => {
  const bad: [string, string][] = [
    ["em dash", "a — b"],
    ["emoji", "launch \u{1F680}"],
    ["pill", 'className="rounded-full"'],
    ["gradient", "background: linear-gradient(red, blue)"],
    ["tailwind stop", 'className="from-amber-500"'],
    ["banned hue", "color: #7c3aed"],
    ["cursor", "window.addEventListener('mousemove', f)"],
    ["generator", "Built with Claude"],
    ["copy", "Unlock your potential"],
  ];
  for (const [label, text] of bad) {
    it(`flags ${label}`, () => expect(run(text).status).toBe(1));
  }
  it("flags raster images", () => expect(run("x", "photo.jpg").status).toBe(1));
  it("passes clean text", () => expect(run('const a = "to the left"; color: #E8A33D').status).toBe(0));
});
