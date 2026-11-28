import "server-only";
import type { Prisma } from "@prisma/client";
import type { Evidence } from "@/engine";
import { emptyState, type ApplicationStage, type CareerState } from "@/data/seed";
import { getDb } from "./db";

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Everything one user owns, as the shared CareerState. Every query is scoped by userId. */
export async function loadState(userId: string): Promise<{ state: CareerState; onboarded: boolean } | null> {
  const db = await getDb();
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      evidence: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
      projects: { orderBy: { createdAt: "asc" } },
      savedJobs: { orderBy: { createdAt: "asc" } },
      applications: { orderBy: { updatedAt: "asc" } },
      snapshots: { orderBy: { at: "asc" } },
      resumeVersions: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!user) return null;
  const p = user.profile;
  const state: CareerState = {
    ...emptyState(p?.displayName ?? ""),
    profile: {
      displayName: p?.displayName ?? "",
      headline: p?.headline ?? null,
      education: p?.education ?? null,
      targetRoleId: p?.targetRole ?? null,
      weeklyHours: p?.weeklyHours ?? null,
      resumeText: p?.resumeText ?? null,
    },
    evidence: user.evidence.map(
      (e): Evidence => ({
        id: e.id,
        skillId: e.skillId,
        type: e.type as Evidence["type"],
        strength: e.strength,
        verification: e.verification as Evidence["verification"],
        occurredAt: e.occurredAt,
        source: e.source,
        supersedes: e.supersedes,
        isTombstone: e.isTombstone,
        title: e.title,
      }),
    ),
    projects: user.projects.map((x) => ({ id: x.id, name: x.name, description: x.description, url: x.url, skillIds: x.skillIds })),
    savedJobIds: user.savedJobs.map((s) => s.jobId),
    applications: user.applications.map((a) => ({ id: a.id, jobId: a.jobId, stage: a.stage as ApplicationStage, notes: a.notes, reminderAt: a.reminderAt })),
    snapshots: user.snapshots.map((s) => ({ at: s.at, cis: s.cis, engineVersion: s.engineVersion })),
    resumeVersions: user.resumeVersions.map((r) => ({ id: r.id, createdAt: iso(r.createdAt), text: r.text })),
  };
  return { state, onboarded: !!p?.onboardedAt };
}

/**
 * Persists the difference between two states produced by the shared reducer.
 * Evidence is insert-only with ON CONFLICT DO NOTHING, so a repeated action
 * completion cannot create a second record. Returns how many evidence rows were new.
 */
export async function persistDiff(userId: string, before: CareerState, after: CareerState): Promise<number> {
  const db = await getDb();
  const known = new Set(before.evidence.map((e) => e.id));
  const newEvidence = after.evidence.filter((e) => !known.has(e.id));

  return db.$transaction(async (tx) => {
    let inserted = 0;
    if (newEvidence.length) {
      const res = await tx.evidence.createMany({
        data: newEvidence.map((e) => ({
          userId,
          id: e.id,
          skillId: e.skillId,
          type: e.type,
          strength: e.strength,
          verification: e.verification,
          occurredAt: e.occurredAt,
          source: e.source,
          supersedes: e.supersedes ?? null,
          isTombstone: !!e.isTombstone,
          title: e.title ?? null,
        })),
        skipDuplicates: true,
      });
      inserted = res.count;
    }

    if (before.profile !== after.profile) {
      const p = after.profile;
      const data = { displayName: p.displayName, headline: p.headline, education: p.education, targetRole: p.targetRoleId, weeklyHours: p.weeklyHours, resumeText: p.resumeText };
      await tx.profile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
    }

    if (before.projects !== after.projects) {
      const keep = new Set(after.projects.map((p) => p.id));
      const removed = before.projects.filter((p) => !keep.has(p.id)).map((p) => p.id);
      if (removed.length) await tx.project.deleteMany({ where: { userId, id: { in: removed } } });
      const prev = new Map(before.projects.map((p) => [p.id, p]));
      for (const p of after.projects) {
        const old = prev.get(p.id);
        const data = { name: p.name, description: p.description, url: p.url, skillIds: p.skillIds };
        if (!old) await tx.project.create({ data: { id: p.id, userId, ...data } });
        else if (old !== p) await tx.project.updateMany({ where: { id: p.id, userId }, data });
      }
    }

    if (before.savedJobIds !== after.savedJobIds) {
      const removed = before.savedJobIds.filter((j) => !after.savedJobIds.includes(j));
      const added = after.savedJobIds.filter((j) => !before.savedJobIds.includes(j));
      if (removed.length) await tx.savedJob.deleteMany({ where: { userId, jobId: { in: removed } } });
      if (added.length) await tx.savedJob.createMany({ data: added.map((jobId) => ({ userId, jobId })), skipDuplicates: true });
    }

    if (before.applications !== after.applications) {
      const keep = new Set(after.applications.map((a) => a.jobId));
      const removed = before.applications.filter((a) => !keep.has(a.jobId)).map((a) => a.jobId);
      if (removed.length) await tx.application.deleteMany({ where: { userId, jobId: { in: removed } } });
      for (const a of after.applications) {
        const data = { stage: a.stage, notes: a.notes, reminderAt: a.reminderAt };
        await tx.application.upsert({ where: { userId_jobId: { userId, jobId: a.jobId } }, create: { id: a.id, userId, jobId: a.jobId, ...data }, update: data });
      }
    }

    const newSnaps = after.snapshots.slice(before.snapshots.length);
    // A snapshot belongs to a completion that actually inserted its record.
    if (newSnaps.length && inserted > 0) {
      await tx.snapshot.createMany({ data: newSnaps.map((s) => ({ userId, at: s.at, cis: s.cis, engineVersion: s.engineVersion })) });
    }

    const knownRv = new Set(before.resumeVersions.map((r) => r.id));
    const newRv = after.resumeVersions.filter((r) => !knownRv.has(r.id));
    if (newRv.length) await tx.resumeVersion.createMany({ data: newRv.map((r) => ({ id: r.id, userId, text: r.text })) });

    return inserted;
  });
}

export async function markOnboarded(userId: string) {
  const db = await getDb();
  await db.profile.update({ where: { userId }, data: { onboardedAt: new Date() } });
}

/** Every row the user owns, for "Export my data". */
export async function exportAccount(userId: string): Promise<Prisma.JsonObject> {
  const db = await getDb();
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      createdAt: true,
      profile: true,
      evidence: { orderBy: { createdAt: "asc" } },
      projects: true,
      savedJobs: true,
      applications: true,
      snapshots: { orderBy: { at: "asc" } },
      resumeVersions: { orderBy: { createdAt: "asc" } },
    },
  });
  return JSON.parse(JSON.stringify(user)) as Prisma.JsonObject;
}

/** Removes the user and, by cascade, every row they own. */
export async function deleteAccount(userId: string): Promise<void> {
  const db = await getDb();
  await db.user.delete({ where: { id: userId } });
}
