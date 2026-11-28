/**
 * Runs against a real PostgreSQL database. Skipped (and reported as skipped)
 * when TEST_DATABASE_URL is not set. Point it at a disposable database:
 *   TEST_DATABASE_URL=postgresql://postgres@localhost:55432/careeros_test pnpm test
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const URL = process.env.TEST_DATABASE_URL;
if (URL) process.env.DATABASE_URL = URL;

describe.skipIf(!URL)("accounts against PostgreSQL", async () => {
  const { getDb } = await import("@/server/db");
  const { registerUser } = await import("@/server/auth");
  const { executeCommand, readCareer } = await import("@/server/career");
  const { authorize, ForbiddenError } = await import("@/server/authorize");
  const { exportAccount, deleteAccount, markOnboarded } = await import("@/server/repo");
  const { hit, RateLimitError } = await import("@/server/rate-limit");

  const tag = Date.now().toString(36);
  let A = { userId: "" };
  let B = { userId: "" };

  beforeAll(async () => {
    const db = await getDb();
    await db.rateLimit.deleteMany({});
    const a = await registerUser({ email: `a-${tag}@example.test`, password: "correct horse battery" });
    const b = await registerUser({ email: `b-${tag}@example.test`, password: "correct horse battery" });
    if (!a.ok || !b.ok) throw new Error("register failed");
    A = { userId: a.userId };
    B = { userId: b.userId };
    await markOnboarded(A.userId);
    await markOnboarded(B.userId);
  });

  afterAll(async () => {
    const db = await getDb();
    await db.user.deleteMany({ where: { email: { endsWith: `-${tag}@example.test` } } });
    await db.$disconnect();
  });

  it("rejects duplicate emails and short passwords", async () => {
    expect((await registerUser({ email: `a-${tag}@example.test`, password: "correct horse battery" })).ok).toBe(false);
    expect((await registerUser({ email: `c-${tag}@example.test`, password: "short" })).ok).toBe(false);
  });

  it("stores bcrypt cost 12 hashes, never the password", async () => {
    const db = await getDb();
    const u = await db.user.findUniqueOrThrow({ where: { id: A.userId } });
    expect(u.passwordHash.startsWith("$2b$12$")).toBe(true);
    expect(u.passwordHash).not.toContain("correct horse");
  });

  it("persists evidence and recomputes from it", async () => {
    const r = await executeCommand(A, { kind: "addEvidence", data: { skillId: "java", type: "project", strength: 0.8, occurredAt: "2026-01-10", title: "A's project" } });
    expect(r.ok).toBe(true);
    const { state } = await readCareer(A);
    expect(state.evidence).toHaveLength(1);
    expect(state.evidence[0]!.verification).toBe("claimed");
  });

  it("ignores client attempts to set verification", async () => {
    const r = await executeCommand(A, { kind: "addEvidence", data: { skillId: "dsa", type: "competitive", strength: 0.9, occurredAt: "2026-01-10", title: "x", verification: "verified" } });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.state.evidence.every((e) => e.verification === "claimed")).toBe(true);
  });

  it("isolates users: B sees none of A's data", async () => {
    const { state } = await readCareer(B);
    expect(state.evidence).toHaveLength(0);
  });

  it("isolates users: B cannot edit or remove A's evidence by id", async () => {
    const aId = (await readCareer(A)).state.evidence[0]!.id;
    const edit = await executeCommand(B, { kind: "editEvidence", targetId: aId, data: { skillId: "java", type: "project", strength: 0.1, occurredAt: "2026-01-10", title: "hijack" } });
    expect(edit.ok).toBe(false);
    const rm = await executeCommand(B, { kind: "removeEvidence", targetId: aId });
    expect(rm.ok).toBe(false);
    const a = (await readCareer(A)).state;
    expect(a.evidence.map((e) => e.title)).not.toContain("hijack");
    expect(a.evidence.some((e) => e.isTombstone)).toBe(false);
  });

  it("isolates users: B cannot touch A's projects", async () => {
    const r = await executeCommand(A, { kind: "upsertProject", data: { id: null, name: "A only", description: null, url: null, skillIds: ["java"] } });
    expect(r.ok).toBe(true);
    const pid = (await readCareer(A)).state.projects[0]!.id;
    expect((await executeCommand(B, { kind: "upsertProject", data: { id: pid, name: "taken", description: null, url: null, skillIds: [] } })).ok).toBe(false);
    await executeCommand(B, { kind: "removeProject", id: pid });
    expect((await readCareer(A)).state.projects.map((p) => p.name)).toEqual(["A only"]);
  });

  it("authorize denies by default and across users", () => {
    expect(() => authorize(A, "read", { type: "career", ownerId: B.userId })).toThrow(ForbiddenError);
    expect(() => authorize(null, "read", { type: "career", ownerId: A.userId })).toThrow(ForbiddenError);
    expect(() => authorize({ userId: "" }, "read", { type: "career", ownerId: "" })).toThrow(ForbiddenError);
    expect(() => authorize(A, "export", { type: "account", ownerId: A.userId })).not.toThrow();
  });

  it("evidence edits append; the database refuses in-place updates", async () => {
    const db = await getDb();
    const before = await db.evidence.count({ where: { userId: A.userId } });
    const id = (await readCareer(A)).state.evidence[0]!.id;
    await executeCommand(A, { kind: "editEvidence", targetId: id, data: { skillId: "java", type: "project", strength: 0.5, occurredAt: "2026-01-10", title: "edited" } });
    expect(await db.evidence.count({ where: { userId: A.userId } })).toBe(before + 1);
    await expect(db.evidence.updateMany({ where: { userId: A.userId }, data: { strength: 1 } })).rejects.toThrow();
  });

  it("completing an action concurrently creates exactly one record and one snapshot", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => executeCommand(A, { kind: "completeAction", actionId: "tech-talk" })));
    expect(results.every((r) => r.ok)).toBe(true);
    const db = await getDb();
    expect(await db.evidence.count({ where: { userId: A.userId, id: "ev_action_tech-talk" } })).toBe(1);
    expect(await db.snapshot.count({ where: { userId: A.userId } })).toBe(1);
    const again = await executeCommand(A, { kind: "completeAction", actionId: "tech-talk" });
    expect(again.ok).toBe(true);
    expect(await db.snapshot.count({ where: { userId: A.userId } })).toBe(1);
  });

  it("export contains only the owner's rows", async () => {
    const ex = (await exportAccount(A.userId)) as { email: string; evidence: { userId: string }[] };
    expect(ex.email).toBe(`a-${tag}@example.test`);
    expect(ex.evidence.length).toBeGreaterThan(0);
    expect(ex.evidence.every((e) => e.userId === A.userId)).toBe(true);
    expect(JSON.stringify(ex)).not.toContain("passwordHash");
  });

  it("rate limiter blocks after the window maximum", async () => {
    const key = `probe-${tag}`;
    for (let i = 0; i < 8; i++) await hit("signIn", key);
    await expect(hit("signIn", key)).rejects.toBeInstanceOf(RateLimitError);
  });

  it("deleting A removes every A row and leaves B intact", async () => {
    const db = await getDb();
    await executeCommand(B, { kind: "addEvidence", data: { skillId: "aws", type: "course", strength: 0.4, occurredAt: "2026-02-01", title: "B's course" } });
    await deleteAccount(A.userId);
    for (const t of ["evidence", "project", "snapshot", "resumeVersion", "application", "savedJob"] as const) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(await (db[t] as any).count({ where: { userId: A.userId } }), t).toBe(0);
    }
    expect(await db.profile.count({ where: { userId: A.userId } })).toBe(0);
    expect((await readCareer(B)).state.evidence).toHaveLength(1);
  });
});
