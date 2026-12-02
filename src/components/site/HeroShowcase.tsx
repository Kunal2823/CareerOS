"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { DEMO_NOW, rankActions, type Evidence } from "@/engine";
import { seedState } from "@/data/seed";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput, modelOf } from "@/lib/career/reducer";
import { Bar } from "@/components/ui/charts";
import { Num } from "@/components/ui/Num";

/*
 * Hero showcase. The real engine runs in the browser on the sample profile, and the first render is
 * done on the server, so it shows content before JavaScript loads. Nothing here is typed in by hand.
 * Motion follows docs/BUILD_PROMPT.md: 120ms colour changes and a short number tween, nothing else.
 */

const SHOWN = ["ev_s01", "ev_s04", "ev_s07", "ev_s14", "ev_s15", "ev_s18"];

const TABS = [
  { id: "proof", label: "Your proof" },
  { id: "goal", label: "Your goal" },
  { id: "next", label: "Your next step" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function readinessLabel(v: number): string {
  if (v >= 800) return "Strong position";
  if (v >= 600) return "Good progress";
  if (v >= 400) return "Building";
  if (v >= 200) return "Early progress";
  return "Just starting";
}

function levelWord(l: number): string {
  if (l < 3) return "Beginner";
  if (l < 5) return "Basic";
  if (l < 7) return "Developing";
  if (l < 9) return "Strong";
  return "Advanced";
}

export function HeroShowcase() {
  const [base] = useState(seedState);
  const [out, setOut] = useState<string[]>([]);
  const [tab, setTab] = useState<TabId>("proof");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const state = useMemo(() => ({ ...base, evidence: base.evidence.filter((e) => !out.includes(e.id)) }), [base, out]);
  const model = useMemo(() => modelOf(state, DEMO_NOW), [state]);
  const next = useMemo(() => rankActions(engineInput(state, DEMO_NOW), model, ACTIONS), [state, model]);

  const shown = SHOWN.map((id) => base.evidence.find((e) => e.id === id)).filter((e): e is Evidence => !!e);
  const more = base.evidence.length - shown.length;

  // The engine may use a 0 to 10 or a 0 to 100 skill scale. People always see out of 10.
  const rawMax = Math.max(0, ...model.gaps.map((g) => g.required)) > 10 ? 100 : 10;
  const toTen = (v: number) => (v * 10) / rawMax;
  const topGaps = model.gaps.filter((g) => g.gap > 0).slice(0, 3);
  const atTarget = model.gaps.filter((g) => g.gap <= 0).length;
  const { cis } = model;
  const winner = next.winner;
  const runnerUp = next.runnerUp;

  const toggle = (id: string) => setOut((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const nextTab = TABS[(i + step + TABS.length) % TABS.length]!;
    setTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <section aria-label="Sample profile, runs in your browser" className="rounded-[6px] border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <p className="text-sm text-muted">
          <span className="tag mr-2">Sample</span>
          Alex Carter (fictional). Runs in your browser.
        </p>
        <button type="button" className="btn btn-ghost btn-sm" disabled={out.length === 0} onClick={() => setOut([])} aria-label="Reset the sample profile">
          <RotateCcw aria-hidden size={13} /> Reset
        </button>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-4 pt-5" aria-live="polite">
        <div>
          <p className="text-sm text-muted">Job readiness</p>
          {cis.displayable ? (
            <p className="mt-1 text-5xl font-semibold tracking-tight text-accent">
              <Num value={cis.value} />
              <span className="ml-2 text-base font-normal text-muted">/ 1000</span>
            </p>
          ) : (
            <p className="mt-1 text-2xl font-semibold">Not enough proof yet</p>
          )}
        </div>
        {cis.displayable && cis.value !== null && <p className="text-lg font-medium">{readinessLabel(cis.value)}</p>}
      </div>

      <div role="tablist" aria-label="Sample profile views" className="flex border-b border-line px-3">
        {TABS.map((t, i) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`-mb-px min-h-11 border-b-2 px-3 text-sm transition-colors duration-[120ms] ${
                active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-5">
        <div role="tabpanel" id="panel-proof" aria-labelledby="tab-proof" hidden={tab !== "proof"}>
          <p className="text-sm text-muted">What Alex has done so far. Take one out and watch the readiness change.</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {shown.map((e) => {
              const off = out.includes(e.id);
              return (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className={`min-w-0 transition-opacity duration-[120ms] ${off ? "opacity-40" : ""}`}>
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="truncate text-xs text-muted">
                      Shows {skillName(e.skillId)} · {e.verification === "verified" ? "Verified" : "Claimed"}
                    </p>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm shrink-0" aria-pressed={off} onClick={() => toggle(e.id)}>
                    {off ? "Put back" : "Take out"}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">{more} more records in the sample count towards the score too.</p>
        </div>

        <div role="tabpanel" id="panel-goal" aria-labelledby="tab-goal" hidden={tab !== "goal"}>
          <p className="text-sm text-muted">
            Target role: <span className="font-medium text-ink">{model.role?.name ?? "not set"}</span>. {atTarget} of {model.gaps.length} skills are at the level the role needs.
          </p>
          {topGaps.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {topGaps.map((g) => {
                const level = g.level === null ? null : toTen(g.level);
                const need = toTen(g.required);
                return (
                  <li key={g.skillId}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{skillName(g.skillId)}</span>
                      <span className="text-muted">
                        {level === null ? "No proof yet" : levelWord(level)}, needs {levelWord(need)}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <Bar
                        value={g.level ?? 0}
                        target={g.required}
                        max={rawMax}
                        label={`${skillName(g.skillId)}: ${level === null ? "no proof yet" : `${level.toFixed(1)} of 10`}, the role needs ${need.toFixed(1)} of 10`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm">Every skill target for this role is met.</p>
          )}
          <p className="mt-4 text-xs text-muted">The marker on each bar shows the level the role needs.</p>
        </div>

        <div role="tabpanel" id="panel-next" aria-labelledby="tab-next" hidden={tab !== "next"}>
          {winner ? (
            <>
              <p className="text-sm text-muted">The one thing to do next</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">{winner.action.title}</p>
              <p className="mt-1 text-sm text-muted">{winner.action.description}</p>
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
                <div>
                  <dt className="text-muted">Time needed</dt>
                  <dd className="mt-0.5 text-base">
                    {winner.action.effortHours} {winner.action.effortHours === 1 ? "hour" : "hours"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Expected impact (estimate)</dt>
                  <dd className="mt-0.5 text-base">About +{Math.round(winner.delta)} points</dd>
                </div>
              </dl>
              {runnerUp && (
                <p className="mt-4 text-sm text-muted">
                  Then: <span className="text-ink">{runnerUp.action.title}</span>
                </p>
              )}
            </>
          ) : (
            <p className="text-sm">No action is available for this combination of proof.</p>
          )}
        </div>
      </div>

      <div className="border-t border-line px-5 py-3">
        <Link href="/demo" className="link inline-flex min-h-9 items-center gap-1 text-sm">
          Explore the full demo <ArrowRight aria-hidden size={14} />
        </Link>
      </div>
    </section>
  );
}
