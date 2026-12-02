"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore, type ReactNode } from "react";

const Scene = dynamic(() => import("./CareerCoreScene"), { ssr: false, loading: () => <StaticCore /> });

const LEGEND: [string, string][] = [
  ["#e8a33d", "Project: proof you add"],
  ["#5bbf8a", "Skill: level the proof earns"],
  ["#ef7b73", "Gap: what the role still needs"],
  ["#e8eaed", "Role: the job you are aiming at"],
];

function StaticCore() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label="Career core: projects and skills orbiting a role">
      {[70, 120, 170].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#2a2f38" strokeWidth="1.5" />
      ))}
      <polygon points="200,150 243,175 243,225 200,250 157,225 157,175" fill="#e8a33d" />
      <rect x="262" y="96" width="14" height="14" fill="#e8a33d" />
      <rect x="96" y="250" width="14" height="14" fill="#5bbf8a" />
      <rect x="300" y="252" width="14" height="14" fill="#5bbf8a" />
      <rect x="196" y="24" width="16" height="16" fill="#ef7b73" />
    </svg>
  );
}

// If WebGL or the 3D chunk fails for any reason, show the flat drawing instead of nothing.
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("CareerOS 3D hero fell back to the flat drawing:", e);
  }
  render() {
    return this.state.failed ? <StaticCore /> : this.props.children;
  }
}

const subscribe = () => () => {};
const reducedNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Hero3D() {
  const reduced = useSyncExternalStore(subscribe, reducedNow, () => false);
  return (
    <figure className="m-0">
      <div className="border border-line bg-surface" style={{ aspectRatio: "1 / 1", maxHeight: 520, width: "100%" }}>
        <Guard>
          <Scene reducedMotion={reduced} />
        </Guard>
      </div>
      <figcaption className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">
        {LEGEND.map(([c, t]) => (
          <span key={t} className="flex items-center gap-2">
            <span aria-hidden style={{ background: c, width: 10, height: 10, display: "inline-block" }} />
            {t}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
