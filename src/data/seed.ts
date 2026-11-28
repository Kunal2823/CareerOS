import { computeModel, DEMO_NOW, ENGINE_VERSION, type Evidence, type Snapshot } from "@/engine";
import { ROLES, SKILLS } from "./taxonomy";

export type ApplicationStage = "interested" | "applied" | "interview" | "offer" | "closed";
export const STAGES: ApplicationStage[] = ["interested", "applied", "interview", "offer", "closed"];

export interface ProfileData {
  displayName: string;
  headline: string | null;
  education: string | null;
  targetRoleId: string | null;
  weeklyHours: number | null;
  resumeText: string | null;
}

export interface ProjectData {
  id: string;
  name: string;
  description: string | null;
  url: string | null;
  skillIds: string[];
}

export interface ApplicationData {
  id: string;
  jobId: string;
  stage: ApplicationStage;
  notes: string;
  reminderAt: string | null;
}

export interface ResumeVersionData {
  id: string;
  createdAt: string;
  text: string;
}

export interface CareerState {
  profile: ProfileData;
  evidence: Evidence[];
  projects: ProjectData[];
  snapshots: Snapshot[];
  savedJobIds: string[];
  applications: ApplicationData[];
  resumeVersions: ResumeVersionData[];
}

const SAMPLE_RESUME = `Alex Carter (sample profile)
Computer Science student, final year

Education
B.Tech Computer Science, 2023 to 2027

Experience
Backend intern, Fernhill Systems (sample), May to June 2026
Built a retry queue for failed webhook deliveries in Java, reduced manual replays by 70 percent.
Wrote integration tests for 12 endpoints.

Projects
WorkQueue: distributed job queue in Java with PostgreSQL and Redis, handles 2,000 jobs per minute in local load tests.
Resume Analyzer: Python tool that extracts skills from resumes.
Realtime Collaboration Platform: TypeScript, React and Node.js editor with presence.

Skills
Java, Python, TypeScript, React, Node.js, PostgreSQL, Redis, Docker, AWS`;

function ev(
  id: string,
  skillId: string,
  type: Evidence["type"],
  strength: number,
  verification: Evidence["verification"],
  occurredAt: string,
  title: string,
): Evidence {
  return { id, skillId, type, strength, verification, occurredAt, source: `seed:${id}`, title };
}

/**
 * Alex Carter, fictional. No level or score is set directly: every number
 * comes from these records through the engine. Java and DSA have recent
 * verified records; AWS, system design and cloud are old or claimed only.
 */
export const SEED_EVIDENCE: Evidence[] = [
  ev("ev_s01", "java", "project", 0.8, "verified", "2026-08-15", "WorkQueue core scheduler"),
  ev("ev_s02", "java", "internship", 0.7, "verified", "2026-06-30", "Fernhill Systems internship, retry queue"),
  ev("ev_s03", "java", "certification", 0.6, "verified", "2026-03-10", "Java SE certification"),
  ev("ev_s04", "dsa", "competitive", 0.7, "verified", "2026-09-01", "Contest rank, 4 of 5 solved"),
  ev("ev_s05", "dsa", "competitive", 0.6, "verified", "2026-05-20", "Graph problem set, 40 solved"),
  ev("ev_s06", "dsa", "course", 0.5, "verified", "2025-12-01", "Algorithms course, final grade A"),
  ev("ev_s07", "postgresql", "project", 0.6, "verified", "2026-08-15", "WorkQueue job store and locking"),
  ev("ev_s08", "redis", "project", 0.5, "claimed", "2026-08-15", "WorkQueue rate limiter"),
  ev("ev_s09", "python", "project", 0.6, "claimed", "2025-08-20", "Resume Analyzer parser"),
  ev("ev_s10", "typescript", "project", 0.6, "claimed", "2026-04-12", "Realtime Collaboration Platform client"),
  ev("ev_s11", "react", "project", 0.6, "claimed", "2026-04-12", "Realtime Collaboration Platform editor UI"),
  ev("ev_s12", "nodejs", "project", 0.5, "claimed", "2026-01-18", "Realtime Collaboration Platform presence server"),
  ev("ev_s13", "docker", "project", 0.5, "claimed", "2026-02-02", "Docker Compose setup for WorkQueue"),
  ev("ev_s14", "aws", "course", 0.4, "claimed", "2024-11-10", "AWS introductory workshop"),
  ev("ev_s15", "system-design", "other", 0.5, "claimed", "2025-02-01", "Read and summarised a design book"),
  ev("ev_s16", "cloud", "course", 0.3, "claimed", "2024-06-01", "Cloud computing elective"),
  ev("ev_s17", "testing", "internship", 0.4, "claimed", "2026-06-30", "Integration tests at Fernhill Systems"),
  ev("ev_s18", "communication", "communication", 0.5, "claimed", "2026-03-22", "Hackathon demo presentation"),
  ev("ev_s19", "api-design", "project", 0.4, "claimed", "2026-08-15", "WorkQueue REST API"),
];

export const SEED_PROJECTS: ProjectData[] = [
  {
    id: "prj_workqueue",
    name: "WorkQueue",
    description:
      "Distributed job queue in Java. Workers lease jobs from PostgreSQL with SKIP LOCKED, Redis holds rate limits, and a dead letter table keeps failed jobs. Handles 2,000 jobs per minute on a laptop load test with 4 workers.",
    url: null,
    skillIds: ["java", "postgresql", "redis", "docker", "api-design"],
  },
  {
    id: "prj_resume_analyzer",
    name: "Resume Analyzer",
    description: "Python command line tool that extracts skills from pasted resume text using a keyword list.",
    url: null,
    skillIds: ["python"],
  },
  {
    id: "prj_collab",
    name: "Realtime Collaboration Platform",
    description:
      "Shared text editor with presence indicators. React client, Node.js WebSocket server, operational transforms for up to 8 concurrent editors.",
    url: null,
    skillIds: ["typescript", "react", "nodejs"],
  },
];

export const SEED_PROFILE: ProfileData = {
  displayName: "Alex Carter",
  headline: "Final year CS student building backend systems",
  education: "B.Tech Computer Science, 2023 to 2027",
  targetRoleId: "backend-swe",
  weeklyHours: 10,
  resumeText: SAMPLE_RESUME,
};

const SNAPSHOT_DATES = ["2026-05-01", "2026-06-01", "2026-07-01", "2026-08-01", "2026-09-01", DEMO_NOW];

/** Snapshots are computed by the engine as of each date, not typed in. */
export function seedSnapshots(): Snapshot[] {
  return SNAPSHOT_DATES.map((at) => {
    const m = computeModel({
      now: at,
      evidence: SEED_EVIDENCE,
      profile: { ...SEED_PROFILE, projectCount: SEED_PROJECTS.length },
      roles: ROLES,
      skills: SKILLS,
    });
    return { at, cis: m.cis.value ?? 0, engineVersion: ENGINE_VERSION };
  });
}

export function seedState(): CareerState {
  return {
    profile: { ...SEED_PROFILE },
    evidence: SEED_EVIDENCE.map((e) => ({ ...e })),
    projects: SEED_PROJECTS.map((p) => ({ ...p, skillIds: [...p.skillIds] })),
    snapshots: seedSnapshots(),
    savedJobIds: ["job-fernhill-backend"],
    applications: [{ id: "app_1", jobId: "job-fernhill-backend", stage: "applied", notes: "Sample application.", reminderAt: "2026-10-08" }],
    resumeVersions: [{ id: "rv_1", createdAt: "2026-09-15", text: SAMPLE_RESUME }],
  };
}

export function emptyState(displayName = ""): CareerState {
  return {
    profile: { displayName, headline: null, education: null, targetRoleId: null, weeklyHours: null, resumeText: null },
    evidence: [],
    projects: [],
    snapshots: [],
    savedJobIds: [],
    applications: [],
    resumeVersions: [],
  };
}
