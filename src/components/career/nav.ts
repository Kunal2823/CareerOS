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

export interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Page slugs in this group. The first one is where the group link goes. */
  slugs: readonly string[];
  /** Advanced groups are collapsed in the sidebar. */
  advanced?: boolean;
}

/**
 * The five primary destinations plus Advanced. Every page in NAV belongs to exactly one group.
 * Routes are unchanged: a group only decides where a page appears in the menus.
 */
export const GROUPS: readonly NavGroup[] = [
  { id: "home", label: "Home", icon: LayoutDashboard, slugs: [""] },
  { id: "proof", label: "My proof", icon: Layers, slugs: ["skills", "projects", "resume", "profile"] },
  { id: "goal", label: "My goal", icon: Target, slugs: ["gaps"] },
  { id: "plan", label: "Plan", icon: ListChecks, slugs: ["next", "roadmap", "applications", "jobs"] },
  { id: "nova", label: "Ask NOVA", icon: MessageSquare, slugs: ["nova"] },
  { id: "advanced", label: "Advanced", icon: Gauge, slugs: ["scores", "what-if", "insights", "checks", "settings"], advanced: true },
];

export interface ResolvedGroup extends NavGroup {
  /** Pages of this group available in the current mode, in group order. */
  pages: NavItem[];
}

/** Groups for a mode, with only the pages that exist in that mode. Empty groups are dropped. */
export function groupsFor(mode: "demo" | "account"): ResolvedGroup[] {
  const available = navFor(mode);
  return GROUPS.map((g) => ({
    ...g,
    pages: g.slugs.map((s) => available.find((n) => n.slug === s)).filter((n): n is NavItem => Boolean(n)),
  })).filter((g) => g.pages.length > 0);
}

export function groupOf(mode: "demo" | "account", slug: string): ResolvedGroup | undefined {
  return groupsFor(mode).find((g) => g.pages.some((p) => p.slug === slug));
}

export function isSection(mode: "demo" | "account", slug: string): boolean {
  return navFor(mode).some((n) => n.slug === slug);
}
