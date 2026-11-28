import type { ActionDef, RoleDef, SkillDef } from "@/engine";

export const SKILLS: SkillDef[] = [
  { id: "java", name: "Java", category: "language" },
  { id: "python", name: "Python", category: "language" },
  { id: "typescript", name: "TypeScript", category: "language" },
  { id: "react", name: "React", category: "frontend" },
  { id: "css", name: "CSS and layout", category: "frontend" },
  { id: "nodejs", name: "Node.js", category: "backend" },
  { id: "api-design", name: "API design", category: "backend" },
  { id: "postgresql", name: "PostgreSQL", category: "data" },
  { id: "redis", name: "Redis", category: "data" },
  { id: "docker", name: "Docker", category: "infra" },
  { id: "aws", name: "AWS", category: "infra" },
  { id: "cloud", name: "Cloud architecture", category: "infra" },
  { id: "system-design", name: "System design", category: "fundamentals" },
  { id: "dsa", name: "DSA", category: "fundamentals" },
  { id: "testing", name: "Testing", category: "fundamentals" },
  { id: "communication", name: "Technical communication", category: "soft" },
];

export const SKILL_IDS = SKILLS.map((s) => s.id);

export function skillName(id: string): string {
  return SKILLS.find((s) => s.id === id)?.name ?? id;
}

export const ROLES: RoleDef[] = [
  {
    id: "backend-swe",
    name: "Backend Software Engineer",
    summary: "Services, data stores and the infrastructure they run on.",
    requirements: [
      { skillId: "java", required: 75, importance: 0.9 },
      { skillId: "dsa", required: 70, importance: 0.8 },
      { skillId: "system-design", required: 65, importance: 0.8 },
      { skillId: "postgresql", required: 65, importance: 0.7 },
      { skillId: "api-design", required: 65, importance: 0.7 },
      { skillId: "aws", required: 55, importance: 0.6 },
      { skillId: "docker", required: 55, importance: 0.6 },
      { skillId: "cloud", required: 50, importance: 0.5 },
      { skillId: "redis", required: 50, importance: 0.5 },
      { skillId: "testing", required: 55, importance: 0.5 },
      { skillId: "python", required: 40, importance: 0.3 },
    ],
  },
  {
    id: "fullstack-swe",
    name: "Full-Stack Software Engineer",
    summary: "User interfaces through to the API and database behind them.",
    requirements: [
      { skillId: "typescript", required: 75, importance: 0.9 },
      { skillId: "react", required: 70, importance: 0.9 },
      { skillId: "nodejs", required: 65, importance: 0.8 },
      { skillId: "css", required: 55, importance: 0.6 },
      { skillId: "postgresql", required: 55, importance: 0.6 },
      { skillId: "api-design", required: 60, importance: 0.6 },
      { skillId: "testing", required: 55, importance: 0.5 },
      { skillId: "dsa", required: 50, importance: 0.5 },
      { skillId: "docker", required: 40, importance: 0.4 },
      { skillId: "aws", required: 40, importance: 0.3 },
    ],
  },
];

export const ACTIONS: ActionDef[] = [
  { id: "aws-deploy", title: "Deploy a project to AWS with a runbook", description: "Ship one existing project to AWS (compute, database, secrets) and write the steps down.", skillId: "aws", evidenceType: "project", strength: 0.7, effortHours: 8, prereqSkills: ["docker"] },
  { id: "design-doc", title: "Write a system design document", description: "Document the architecture of one project: components, data flow, failure modes and trade-offs.", skillId: "system-design", evidenceType: "project", strength: 0.6, effortHours: 6, prereqSkills: [] },
  { id: "cloud-course", title: "Finish a cloud fundamentals course", description: "Complete a structured course on networking, IAM and managed services, with notes.", skillId: "cloud", evidenceType: "course", strength: 0.5, effortHours: 12, prereqSkills: [] },
  { id: "redis-cache", title: "Add a Redis cache and measure hit rate", description: "Put a cache in front of a slow read path and record the hit rate and latency before and after.", skillId: "redis", evidenceType: "project", strength: 0.6, effortHours: 5, prereqSkills: ["postgresql"] },
  { id: "dsa-graphs", title: "Solve 15 graph problems and log them", description: "Work through BFS, DFS, shortest path and topological sort problems with written notes.", skillId: "dsa", evidenceType: "competitive", strength: 0.5, effortHours: 8, prereqSkills: [], repeatable: { cooldownDays: 14 } },
  { id: "tech-talk", title: "Give a 10 minute technical talk", description: "Present how one of your projects works to a club, class or meetup and keep the slides.", skillId: "communication", evidenceType: "communication", strength: 0.6, effortHours: 4, prereqSkills: [] },
  { id: "api-contract", title: "Write an OpenAPI contract with tests", description: "Specify one service's API and add contract tests that run in CI.", skillId: "api-design", evidenceType: "project", strength: 0.6, effortHours: 6, prereqSkills: [] },
  { id: "integration-tests", title: "Add integration tests to a project", description: "Cover the main request paths with tests against a real database.", skillId: "testing", evidenceType: "project", strength: 0.6, effortHours: 6, prereqSkills: [] },
  { id: "pg-indexing", title: "Profile and index slow queries", description: "Use EXPLAIN ANALYZE on three slow queries, add indexes and record the timings.", skillId: "postgresql", evidenceType: "project", strength: 0.6, effortHours: 5, prereqSkills: [] },
  { id: "react-forms", title: "Build an accessible React form flow", description: "Multi-step form with validation, keyboard support and error summaries.", skillId: "react", evidenceType: "project", strength: 0.6, effortHours: 6, prereqSkills: ["typescript"] },
  { id: "ts-strict", title: "Move a project to strict TypeScript", description: "Turn on strict mode and fix every error without any-casts.", skillId: "typescript", evidenceType: "project", strength: 0.6, effortHours: 6, prereqSkills: [] },
  { id: "css-layout", title: "Rebuild a page with grid layout", description: "Responsive layout at three widths without a CSS framework.", skillId: "css", evidenceType: "project", strength: 0.5, effortHours: 4, prereqSkills: [] },
  { id: "node-streams", title: "Build a streaming file processor in Node.js", description: "Process a large file with streams and back-pressure, and measure memory.", skillId: "nodejs", evidenceType: "project", strength: 0.6, effortHours: 8, prereqSkills: [] },
  { id: "multi-region", title: "Run a service across two cloud regions", description: "Active-passive deployment with a tested failover.", skillId: "cloud", evidenceType: "project", strength: 0.8, effortHours: 30, prereqSkills: ["aws"] },
];

export const EVIDENCE_TYPE_LABELS: Record<string, string> = {
  project: "Project",
  work: "Work",
  internship: "Internship",
  certification: "Certification",
  course: "Course",
  competitive: "Competitive",
  communication: "Communication",
  other: "Other",
};
