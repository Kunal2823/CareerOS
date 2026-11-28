import {
  Activity,
  Briefcase,
  FileText,
  FlaskConical,
  FolderGit2,
  Gauge,
  Kanban,
  Layers,
  LayoutDashboard,
  ListChecks,
  Map,
  MessageSquare,
  Settings,
  Target,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  slug: string;
  label: string;
  icon: LucideIcon;
  mobile?: boolean;
  only?: "demo" | "account";
}

/** Only pages that work are listed. */
export const NAV: NavItem[] = [
  { slug: "", label: "Overview", icon: LayoutDashboard, mobile: true },
  { slug: "skills", label: "Skills and evidence", icon: Layers, mobile: true },
  { slug: "gaps", label: "Role and gaps", icon: Target, mobile: true },
  { slug: "next", label: "Next action", icon: ListChecks, mobile: true },
  { slug: "what-if", label: "What-if", icon: FlaskConical },
  { slug: "scores", label: "Score breakdown", icon: Gauge },
  { slug: "projects", label: "Projects", icon: FolderGit2 },
  { slug: "resume", label: "Resume", icon: FileText },
  { slug: "jobs", label: "Sample jobs", icon: Briefcase },
  { slug: "applications", label: "Applications", icon: Kanban },
  { slug: "roadmap", label: "Roadmap", icon: Map },
  { slug: "insights", label: "Insights", icon: Activity },
  { slug: "nova", label: "NOVA assistant", icon: MessageSquare },
  { slug: "profile", label: "Profile", icon: User },
  { slug: "checks", label: "Engine checks", icon: ListChecks, only: "demo" },
  { slug: "settings", label: "Settings", icon: Settings, only: "account" },
];

/** Sections with a working page. A slug is added here only when its view exists in Sections.tsx. */
export const READY_SLUGS: readonly string[] = ["", "skills", "gaps", "next", "what-if", "checks", "settings", "scores", "profile", "projects", "resume", "jobs", "applications", "roadmap", "nova", "insights"];

export function navFor(mode: "demo" | "account"): NavItem[] {
  return NAV.filter((n) => (!n.only || n.only === mode) && READY_SLUGS.includes(n.slug));
}

export function isSection(mode: "demo" | "account", slug: string): boolean {
  return navFor(mode).some((n) => n.slug === slug);
}
