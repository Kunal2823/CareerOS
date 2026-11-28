import type { RoleRequirement } from "@/engine";

export interface SampleJobDef {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  level: "Intern" | "Junior" | "Mid";
  postedAt: string;
  summary: string;
  requirements: RoleRequirement[];
}

/** Invented companies and listings. Labelled "Sample jobs, not live listings" wherever shown. */
export const SAMPLE_JOBS: SampleJobDef[] = [
  {
    id: "job-fernhill-backend",
    title: "Junior Backend Engineer",
    company: "Fernhill Systems",
    location: "Pune",
    remote: false,
    level: "Junior",
    postedAt: "2026-09-22",
    summary: "Java services for a logistics scheduling product.",
    requirements: [
      { skillId: "java", required: 70, importance: 0.9 },
      { skillId: "postgresql", required: 60, importance: 0.7 },
      { skillId: "dsa", required: 60, importance: 0.6 },
      { skillId: "docker", required: 45, importance: 0.4 },
    ],
  },
  {
    id: "job-quarry-platform",
    title: "Platform Engineer, Graduate",
    company: "Quarry Lane Labs",
    location: "Bengaluru",
    remote: true,
    level: "Junior",
    postedAt: "2026-09-18",
    summary: "Internal deployment tooling on AWS.",
    requirements: [
      { skillId: "aws", required: 65, importance: 0.9 },
      { skillId: "docker", required: 60, importance: 0.8 },
      { skillId: "cloud", required: 60, importance: 0.8 },
      { skillId: "python", required: 50, importance: 0.5 },
    ],
  },
  {
    id: "job-tidewater-fullstack",
    title: "Full-Stack Developer",
    company: "Tidewater Studio",
    location: "Remote",
    remote: true,
    level: "Junior",
    postedAt: "2026-09-27",
    summary: "React and Node.js for a booking product.",
    requirements: [
      { skillId: "typescript", required: 70, importance: 0.9 },
      { skillId: "react", required: 70, importance: 0.9 },
      { skillId: "nodejs", required: 60, importance: 0.7 },
      { skillId: "css", required: 50, importance: 0.5 },
    ],
  },
  {
    id: "job-orchid-intern",
    title: "Backend Intern",
    company: "Orchid Ledger",
    location: "Hyderabad",
    remote: false,
    level: "Intern",
    postedAt: "2026-09-12",
    summary: "Payments reconciliation jobs in Java.",
    requirements: [
      { skillId: "java", required: 55, importance: 0.9 },
      { skillId: "dsa", required: 55, importance: 0.7 },
      { skillId: "testing", required: 40, importance: 0.4 },
    ],
  },
  {
    id: "job-basalt-data",
    title: "Data Platform Engineer",
    company: "Basalt Works",
    location: "Mumbai",
    remote: false,
    level: "Mid",
    postedAt: "2026-08-30",
    summary: "Streaming pipelines and storage tuning.",
    requirements: [
      { skillId: "python", required: 70, importance: 0.8 },
      { skillId: "postgresql", required: 70, importance: 0.8 },
      { skillId: "system-design", required: 65, importance: 0.7 },
      { skillId: "redis", required: 55, importance: 0.5 },
    ],
  },
  {
    id: "job-meridian-api",
    title: "API Engineer",
    company: "Meridian Freight",
    location: "Remote",
    remote: true,
    level: "Junior",
    postedAt: "2026-09-25",
    summary: "Public REST APIs used by carriers.",
    requirements: [
      { skillId: "api-design", required: 65, importance: 0.9 },
      { skillId: "java", required: 60, importance: 0.7 },
      { skillId: "testing", required: 55, importance: 0.6 },
      { skillId: "redis", required: 45, importance: 0.4 },
    ],
  },
  {
    id: "job-lantern-frontend",
    title: "Frontend Engineer",
    company: "Lantern Health",
    location: "Chennai",
    remote: false,
    level: "Junior",
    postedAt: "2026-09-08",
    summary: "Accessible patient-facing forms.",
    requirements: [
      { skillId: "react", required: 65, importance: 0.9 },
      { skillId: "css", required: 65, importance: 0.8 },
      { skillId: "typescript", required: 60, importance: 0.7 },
      { skillId: "testing", required: 45, importance: 0.4 },
    ],
  },
  {
    id: "job-cobalt-sre",
    title: "Site Reliability Engineer",
    company: "Cobalt Harbor",
    location: "Remote",
    remote: true,
    level: "Mid",
    postedAt: "2026-09-02",
    summary: "On-call, capacity planning and incident reviews.",
    requirements: [
      { skillId: "cloud", required: 70, importance: 0.9 },
      { skillId: "aws", required: 70, importance: 0.8 },
      { skillId: "system-design", required: 65, importance: 0.7 },
      { skillId: "communication", required: 50, importance: 0.4 },
    ],
  },
];
