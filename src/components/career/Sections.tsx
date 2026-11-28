"use client";

import { Suspense } from "react";
import { Dashboard } from "./views/Dashboard";
import { EngineChecks } from "./views/EngineChecks";
import { Gaps } from "./views/Gaps";
import { NextAction } from "./views/NextAction";
import { Skills } from "./views/Skills";
import { WhatIf } from "./views/WhatIf";
import { Settings } from "./views/Settings";
import { Scores } from "./views/Scores";
import { Profile } from "./views/Profile";
import { Projects } from "./views/Projects";
import { Resume } from "./views/Resume";
import { Jobs } from "./views/Jobs";
import { Applications } from "./views/Applications";
import { Roadmap } from "./views/Roadmap";
import { Nova } from "./views/Nova";
import { Insights } from "./views/Insights";

const VIEWS: Record<string, () => React.ReactNode> = {
  "": Dashboard,
  skills: Skills,
  gaps: Gaps,
  next: NextAction,
  "what-if": WhatIf,
  checks: EngineChecks,
  settings: Settings,
  scores: Scores,
  profile: Profile,
  projects: Projects,
  resume: Resume,
  jobs: Jobs,
  applications: Applications,
  roadmap: Roadmap,
  nova: Nova,
  insights: Insights,
};

export const VIEW_SLUGS = Object.keys(VIEWS);

export function Section({ slug }: { slug: string }) {
  const View = VIEWS[slug];
  if (!View) return null;
  return (
    <Suspense>
      <View />
    </Suspense>
  );
}
