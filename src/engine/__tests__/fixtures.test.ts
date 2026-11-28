import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  activeEvidence,
  combineSubscores,
  completeAction,
  computeGaps,
  computeModel,
  explainChange,
  rankActions,
  rankCandidates,
  round,
  runWhatIf,
  skillLevelFromActive,
  type ActionDef,
  type Evidence,
  type RoleDef,
} from "@/engine";
import { ACTIONS, ROLES, SKILLS } from "@/data/taxonomy";
import { seedState } from "@/data/seed";

const NOW = "2026-10-01";
const TODAY = "2026-10-01";
const D540 = "2025-04-09";
const D2160 = "2020-11-01";

function rec(p: Partial<Evidence> & Pick<Evidence, "id">): Evidence {
  return {
    skillId: "java",
    type: "project",
    strength: 0.8,
    verification: "verified",
    occurredAt: TODAY,
    source: `src_${p.id}`,
    ...p,
  };
}

function level(records: Evidence[], skillId = "java") {
  const { active, dropped } = activeEvidence(records, NOW);
  const sl = skillLevelFromActive(skillId, active, NOW);
  return { level: sl.level === null ? null : round(sl.level, 1), confidence: round(sl.confidence, 2), active, dropped };
}

const F3 = [
  rec({ id: "a", verification: "claimed", strength: 0.6, source: "s1" }),
  rec({ id: "b", verification: "inferred", strength: 0.5, source: "s2" }),
];

function demoInput(state = seedState()) {
  return {
    now: NOW,
    evidence: state.evidence,
    profile: { ...state.profile, projectCount: state.projects.length },
    roles: ROLES,
    skills: SKILLS,
  };
}

describe("ENGINE_SPEC v2.1.0 fixtures", () => {
  it("F1 one verified 0.8 today", () => {
    expect(level([rec({ id: "x" })])).toMatchObject({ level: 80.0, confidence: 0.5 });
  });

  it("F2 one verified 0.8, 540 days old", () => {
    expect(level([rec({ id: "x", occurredAt: D540 })])).toMatchObject({ level: 40.0, confidence: 0.25 });
  });

  it("F3 claimed 0.6 + inferred 0.5", () => {
    expect(level(F3).level).toBe(44.7);
  });

  it("F4 dedup ignores id", () => {
    const dup = { ...F3[1]!, id: "b2" };
    const r = level([...F3, dup]);
    expect(r.level).toBe(44.7);
    expect(r.dropped.some((d) => d.reason === "duplicate")).toBe(true);
  });

  it("F5 supersession drops the claimed record", () => {
    const r = level([...F3, rec({ id: "c", verification: "inferred", strength: 0.6, source: "s3", supersedes: "a" })]);
    expect(r.level).toBe(55.2);
    expect(r.active.map((e) => e.id)).not.toContain("a");
  });

  it("F6 future-dated record ignored and flagged", () => {
    const r = level([rec({ id: "x" }), rec({ id: "f", occurredAt: "2027-01-01" })]);
    expect(r.level).toBe(80.0);
    expect(r.dropped).toContainEqual(expect.objectContaining({ id: "f", reason: "future" }));
  });

  it("F7 decay floor", () => {
    expect(level([rec({ id: "x", occurredAt: D2160 })]).level).toBe(20.0);
  });

  it("F8 gap", () => {
    const role: RoleDef = { id: "r", name: "r", summary: "", requirements: [{ skillId: "java", required: 70, importance: 0.8 }] };
    const gaps = computeGaps(role, {
      java: { skillId: "java", level: 44.7, confidence: 1, evidenceCount: 1, stalenessDays: 0, stale: false, contributions: [] },
    });
    expect(round(gaps[0]!.gap, 2)).toBe(20.24);
  });

  it("F9 CIS over measured subscores", () => {
    const r = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50 });
    expect(r).toMatchObject({ value: 656, confidence: 0.45, displayable: true });
  });

  it("F10 empty profile", () => {
    const m = computeModel({
      now: NOW,
      evidence: [],
      profile: { headline: null, education: null, targetRoleId: null, weeklyHours: null, resumeText: null, projectCount: 0 },
      roles: ROLES,
      skills: SKILLS,
    });
    for (const sl of Object.values(m.levels)) expect(sl.level).toBeNull();
    expect(m.cis.displayable).toBe(false);
    expect(JSON.stringify(m)).not.toContain("NaN");
    const walk = (v: unknown): void => {
      if (typeof v === "number") expect(Number.isNaN(v)).toBe(false);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    walk(m);
  });

  it("F11 rank by delta per hour", () => {
    const r = rankCandidates(
      [
        { id: "A", delta: 12, effortHours: 8 },
        { id: "B", delta: 9, effortHours: 4 },
      ],
      10,
    );
    expect(r.ranked.map((x) => x.id)).toEqual(["B", "A"]);
    expect(r.ranked[0]!.perHour).toBe(2.25);
    expect(r.ranked[1]!.perHour).toBe(1.5);
  });

  it("F12 effort above 2 weeks excluded", () => {
    const r = rankCandidates([{ id: "C", delta: 20, effortHours: 30 }], 10);
    expect(r.ranked).toHaveLength(0);
    expect(r.excluded.map((x) => x.id)).toEqual(["C"]);
  });

  it("F13 permutation invariance", () => {
    const input = demoInput();
    const a = computeModel(input);
    const shuffled = [...input.evidence].reverse();
    const b = computeModel({ ...input, evidence: shuffled });
    expect(b.levels).toEqual(a.levels);
    expect(b.cis).toEqual(a.cis);
    expect(b.gaps).toEqual(a.gaps);
  });

  it("F14 monotonicity", () => {
    const input = demoInput();
    const before = computeModel(input);
    const after = computeModel({ ...input, evidence: [...input.evidence, rec({ id: "new", skillId: "aws", strength: 0.5 })] });
    expect(after.levels.aws!.level!).toBeGreaterThanOrEqual(before.levels.aws!.level ?? 0);
  });

  it("F15 What-If then Reset leaves saved profile unchanged", () => {
    const state = seedState();
    const original = structuredClone(state);
    const input = demoInput(state);
    const base = computeModel(input);
    runWhatIf(input, base, [{ skillId: "aws", type: "project", strength: 0.8 }]);
    expect(state).toEqual(original);
  });

  it("F16 complete one action three times", () => {
    const input = demoInput();
    const action = ACTIONS.find((a) => a.id === "design-doc")!;
    let ev: readonly Evidence[] = input.evidence;
    const base = computeModel(input);
    ev = completeAction(action, ev, NOW);
    const once = computeModel({ ...input, evidence: ev });
    ev = completeAction(action, ev, NOW);
    ev = completeAction(action, ev, NOW);
    expect(ev.filter((e) => e.id === "ev_action_design-doc")).toHaveLength(1);
    const thrice = computeModel({ ...input, evidence: ev });
    expect(thrice.cis).toEqual(once.cis);
    expect(once.cis.raw).not.toBe(base.cis.raw);
    const ranking = rankActions({ ...input, evidence: ev }, thrice, ACTIONS);
    expect(ranking.ranked.map((r) => r.action.id)).not.toContain("design-doc");
  });

  it("F17 demo is reproducible", () => {
    const run = () => {
      const input = demoInput(seedState());
      const m = computeModel(input);
      return { levels: m.levels, subscores: m.subscores, cis: m.cis, gaps: m.gaps, ranking: rankActions(input, m, ACTIONS).ranked.map((r) => [r.action.id, r.delta]) };
    };
    expect(run()).toEqual(run());
  });

  it("F18 tombstone removes its target and contributes nothing", () => {
    const r = level([...F3, rec({ id: "t", isTombstone: true, strength: 0, source: "s4", supersedes: "b" })]);
    expect(r.level).toBe(21.0);
    expect(r.active.map((e) => e.id)).toEqual(["a"]);
  });

  it("F19 coverage rule", () => {
    const before = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50 });
    const after = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50, projectProof: 10 });
    expect(after).toMatchObject({ value: 485, confidence: 0.65 });
    const notes = explainChange(before, after);
    expect(notes.some((n) => n.includes("Newly measured: Project Proof"))).toBe(true);
  });

  it("F20 supersession chain keeps only the last", () => {
    const r = level([
      rec({ id: "A", verification: "claimed", strength: 0.6, source: "s1" }),
      rec({ id: "B", verification: "inferred", strength: 0.5, source: "s2", supersedes: "A" }),
      rec({ id: "C", verification: "inferred", strength: 0.6, source: "s3", supersedes: "B" }),
    ]);
    expect(r.active.map((e) => e.id)).toEqual(["C"]);
    expect(r.level).toBe(36.0);
  });
});

describe("properties", () => {
  const arbRecord = fc.record({
    id: fc.uuid(),
    skillId: fc.constantFrom("java", "dsa", "aws"),
    type: fc.constantFrom("project", "work", "course", "communication"),
    strength: fc.double({ min: 0, max: 1, noNaN: true }),
    verification: fc.constantFrom("claimed", "inferred", "verified"),
    occurredAt: fc.integer({ min: 0, max: 3000 }).map((d) => new Date(Date.UTC(2019, 0, 1) + d * 86_400_000).toISOString().slice(0, 10)),
    source: fc.string({ minLength: 1, maxLength: 4 }),
  }) as fc.Arbitrary<Evidence>;

  it("levels stay within 0 to 100 and never NaN", () => {
    fc.assert(
      fc.property(fc.array(arbRecord, { maxLength: 25 }), (records) => {
        const { active } = activeEvidence(records, NOW);
        for (const s of ["java", "dsa", "aws"]) {
          const l = skillLevelFromActive(s, active, NOW).level;
          if (l !== null) {
            expect(l).toBeGreaterThanOrEqual(0);
            expect(l).toBeLessThanOrEqual(100);
          }
        }
      }),
    );
  });

  it("order does not matter", () => {
    fc.assert(
      fc.property(fc.array(arbRecord, { maxLength: 20 }), (records) => {
        const a = activeEvidence(records, NOW);
        const b = activeEvidence([...records].reverse(), NOW);
        expect(b.active).toEqual(a.active);
      }),
    );
  });

  it("adding a valid verified record never lowers that skill", () => {
    fc.assert(
      fc.property(fc.array(arbRecord, { maxLength: 15 }), fc.double({ min: 0, max: 1, noNaN: true }), (records, s) => {
        const before = skillLevelFromActive("java", activeEvidence(records, NOW).active, NOW).level ?? 0;
        const extra = rec({ id: "zz-extra", source: "unique-extra", strength: s });
        const after = skillLevelFromActive("java", activeEvidence([...records, extra], NOW).active, NOW).level ?? 0;
        expect(after).toBeGreaterThanOrEqual(before - 1e-9);
      }),
    );
  });

  it("CIS stays within 0 to 1000", () => {
    fc.assert(
      fc.property(fc.dictionary(fc.constantFrom("technicalDepth", "projectProof", "dsa", "communication"), fc.double({ min: 0, max: 100, noNaN: true })), (subs) => {
        const r = combineSubscores(subs);
        if (r.value !== null) {
          expect(r.value).toBeGreaterThanOrEqual(0);
          expect(r.value).toBeLessThanOrEqual(1000);
        }
      }),
    );
  });

  it("completing any action twice equals once", () => {
    const input = demoInput();
    for (const a of ACTIONS as ActionDef[]) {
      const once = completeAction(a, input.evidence, NOW);
      expect(completeAction(a, once, NOW)).toBe(once);
    }
  });
});
