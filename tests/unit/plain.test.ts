import { describe, expect, it } from "vitest";
import { approxPoints, effortLabel, progressLine, readinessLabel } from "@/lib/career/plain";

describe("plain language helpers", () => {
  it("labels readiness by band and handles a missing score", () => {
    expect(readinessLabel(634)).toBe("Good progress");
    expect(readinessLabel(0)).toBe("Just starting");
    expect(readinessLabel(1000)).toBe("Strong position");
    expect(readinessLabel(null)).toBe("Not enough proof yet");
  });

  it("rounds score changes to whole points", () => {
    expect(approxPoints(31.08)).toBe("About +31 points");
    expect(approxPoints(0.4)).toBe("About +0 points");
    expect(approxPoints(-2.6)).toBe("About -3 points");
    expect(approxPoints(1)).toBe("About +1 point");
  });

  it("pluralises effort", () => {
    expect(effortLabel(1)).toBe("1 hour");
    expect(effortLabel(4)).toBe("4 hours");
  });

  it("describes progress in one sentence", () => {
    expect(progressLine({ hasTrend: true, change: 225, first: { at: "2026-05-01" } })).toBe("You have gained 225 points since May.");
    expect(progressLine({ hasTrend: true, change: -10, first: { at: "2026-05-01" } })).toBe("You are 10 points lower than in May.");
    expect(progressLine({ hasTrend: true, change: 0, first: { at: "2026-05-01" } })).toBe("No change since May.");
    expect(progressLine({ hasTrend: false, change: null, first: null })).toBeNull();
  });
});
