"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, ChevronRight, Clock } from "lucide-react";
import { momentum, rankActions, round, SUBSCORE_IDS, type ActionEstimate } from "@/engine";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { approxPoints, effortLabel, progressLine, readinessLabel } from "@/lib/career/plain";
import { Bar, Sparkline } from "@/components/ui/charts";
import { Num } from "@/components/ui/Num";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { isSection } from "../nav";
import { ChangeNotes, cisReceiptLines, Empty, EstimateTag, fmt1, fmt2, PageHead } from "../parts";

/** A quiet "show more" control. The answer stays on top; the reasoning opens on request. */
function Disclose({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details className="group mt-3 text-sm">
      <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1 rounded-[6px] text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden size={14} className="transition-transform group-open:rotate-90" />
        {summary}
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

function ActionFacts({ a }: { a: ActionEstimate }) {
  return (
    <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
      <div>
        <dt className="text-muted">Time needed</dt>
        <dd className="mt-0.5 flex items-center gap-1.5 text-base">
          <Clock aria-hidden size={14} className="text-muted" />
          {effortLabel(a.action.effortHours)}
        </dd>
      </div>
      <div>
        <dt className="text-muted">Expected impact</dt>
        <dd className="mt-0.5 text-base text-accent">{approxPoints(a.delta)} on your readiness</dd>
      </div>
    </dl>
  );
}

export function Dashboard() {
  const { state, model, now, basePath, mode } = useCareer();
  const next = useMemo(() => rankActions(engineInput(state, now), model, ACTIONS), [state, now, model]);
  const mom = momentum(state.snapshots);
  const topGaps = model.gaps.filter((g) => g.gap > 0).slice(0, 3);
  const { cis } = model;
  const winner = next.winner;
  const runnerUp = next.runnerUp;
  const progress = progressLine(mom);

  return (
    <div>
      <PageHead
        title="Home"
        lead={model.role ? `Target role: ${model.role.name}. Figures as of ${now}.` : "Set a target role to see gaps and alignment."}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* The answer: what to do next */}
        <section className="rounded-[6px] border border-line bg-surface p-6 md:p-8 lg:col-span-8" aria-labelledby="na-h">
          <div className="flex items-center justify-between gap-3">
            <h2 id="na-h" className="text-sm font-medium text-muted">
              Your next step
            </h2>
            <EstimateTag />
          </div>
          {winner ? (
            <div className="mt-3">
              <p className="text-2xl font-semibold tracking-tight md:text-3xl">{winner.action.title}</p>
              <p className="prose-body mt-2 text-muted">{winner.action.description}</p>
              <p className="mt-3 text-sm">
                Why this one: it adds proof for <span className="font-medium">{skillName(winner.action.skillId)}</span> and gives the biggest boost for the time it takes.
              </p>
              <ActionFacts a={winner} />
              <Link href={`${basePath}/next`} className="btn btn-primary mt-6">
                Start <ArrowRight aria-hidden size={15} />
              </Link>
              <Disclose summary="Why this recommendation?">
                <Receipt
                  summary="Show the calculation"
                  formula="points per hour = estimated score change / effort in hours"
                  lines={[
                    { label: "Estimated score change", value: `${winner.delta >= 0 ? "+" : ""}${winner.delta.toFixed(2)}` },
                    { label: "Effort", value: `${winner.action.effortHours} h` },
                    { label: "Score change per hour", value: fmt2(winner.perHour) },
                  ]}
                  notes={next.why ? [`${runnerUp ? `Why not ${runnerUp.action.title}: ` : ""}${next.why}`] : []}
                />
                <ChangeNotes notes={winner.changeNotes} />
              </Disclose>
            </div>
          ) : (
            <div className="mt-3">
              <Empty title="No eligible action">
                {state.profile.weeklyHours ? "Every catalog action is completed or blocked by a prerequisite." : "Set your weekly hours so actions can be sized to your time."}
              </Empty>
            </div>
          )}
        </section>

        {/* Where you stand: visible, but secondary */}
        <section className="rounded-[6px] border border-line bg-surface p-6 lg:col-span-4" aria-labelledby="cis-h">
          <h2 id="cis-h" className="text-sm font-medium text-muted">
            Your job readiness
          </h2>
          {cis.displayable ? (
            <>
              <p data-testid="readiness" className="mt-2 text-5xl font-semibold tracking-tight text-accent">
                <Num value={cis.value} />
                <span className="ml-2 align-baseline text-base font-normal text-muted">/ 1000</span>
              </p>
              <p className="mt-1 font-medium">{readinessLabel(cis.value)}</p>
            </>
          ) : (
            <p className="mt-2 text-xl font-semibold">Not enough proof yet</p>
          )}
          <div className="mt-4 border-t border-line pt-4">
            {mom.hasTrend ? (
              <div className="flex items-center gap-3">
                <Sparkline points={mom.points.map((p) => p.cis)} label={`Score from ${mom.first!.cis} on ${mom.first!.at} to ${mom.last!.cis} on ${mom.last!.at}`} />
                <p className="text-sm text-muted">{progress}</p>
              </div>
            ) : (
              <p className="text-sm text-muted">No trend yet. A snapshot is saved each time you complete an action.</p>
            )}
          </div>
          <Disclose summary="Why this score?">
            <Receipt
              summary="Show the calculation"
              formula={"CIS = round(10 x sum(weight x subscore) / sum(weight))\nover measured subscores only; unmeasured areas are skipped, never zero."}
              lines={[
                ...cisReceiptLines(cis),
                { label: "Sum of measured weights (coverage)", value: cis.confidence.toFixed(2) },
                { label: "Unrounded score", value: cis.raw === null ? "n/a" : cis.raw.toFixed(2) },
              ]}
              notes={[
                `Coverage: ${Math.round(cis.confidence * 100)}% of the areas the score covers have proof behind them.`,
                ...(!cis.displayable && cis.value !== null ? ["A score needs at least 30% coverage before it is shown."] : []),
                "Adding weak proof to an unmeasured area can lower the score, because that area joins the average. Coverage rises at the same time.",
              ]}
            />
          </Disclose>
        </section>

        {/* What to work on */}
        <section className="rounded-[6px] border border-line bg-surface p-6 lg:col-span-7" aria-labelledby="gap-h">
          <h2 id="gap-h" className="text-sm font-medium text-muted">
            Skills to work on
          </h2>
          {topGaps.length ? (
            <ul className="mt-3 space-y-3">
              {topGaps.map((g) => (
                <li key={g.skillId}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span>
                      {skillName(g.skillId)}
                      {g.noEvidence && <span className="tag ml-2">no proof yet</span>}
                      {g.stale && <span className="tag ml-2">Needs a refresh</span>}
                    </span>
                    <span className="num text-muted">
                      {fmt1(g.level)} / {g.required}
                    </span>
                  </div>
                  <Bar value={g.level ?? 0} target={g.required} label={`${skillName(g.skillId)} level ${fmt1(g.level)}, required ${g.required}`} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3">
              <Empty title={model.role ? "No gaps for this role" : "No target role"}>{model.role ? null : "Pick a role on the My goal page."}</Empty>
            </div>
          )}
          {topGaps[0] && (
            <Receipt
              lines={topGaps.map((g) => ({
                label: `${g.skillId}: max(0, ${g.required} - ${fmt1(g.level ?? 0)}) x ${g.importance}`,
                value: round(g.gap, 2).toFixed(2),
              }))}
              formula="gap = max(0, required - level) x importance; no evidence counts as level 0"
            />
          )}
          {isSection(mode, "gaps") && model.role && (
            <Link href={`${basePath}/gaps`} className="link mt-3 inline-block text-sm">
              See all gaps for {model.role.name}
            </Link>
          )}
        </section>

        {/* The runner-up */}
        <section className="rounded-[6px] border border-line bg-surface p-6 lg:col-span-5" aria-labelledby="ru-h">
          <h2 id="ru-h" className="text-sm font-medium text-muted">
            Also worth doing
          </h2>
          {runnerUp ? (
            <div className="mt-3">
              <p className="text-lg font-semibold">{runnerUp.action.title}</p>
              <p className="mt-1 text-sm text-muted">{runnerUp.action.description}</p>
              <ActionFacts a={runnerUp} />
              <Link href={`${basePath}/next`} className="link mt-4 inline-block text-sm">
                See other options
              </Link>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">No second option right now.</p>
          )}
        </section>

        {/* The detail, on request */}
        <section className="rounded-[6px] border border-line bg-surface px-6 py-3 lg:col-span-12" aria-label="Score breakdown">
          <Disclose summary="See breakdown">
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th>Area</th>
                  <th>Weight</th>
                  <th>Value</th>
                  <th>Bar</th>
                </tr>
              </thead>
              <tbody>
                {SUBSCORE_IDS.map((id) => {
                  const s = model.subscores[id];
                  return (
                    <tr key={id} className="border-b border-line/60 last:border-0">
                      <td className="py-2 pr-3">{s.label}</td>
                      <td className="num py-2 pr-3 text-muted">{s.weight.toFixed(2)}</td>
                      <td className="num w-16 py-2 pr-3 text-right">{s.value === null ? <span className="text-muted">n/a</span> : fmt1(s.value)}</td>
                      <td className="w-1/3 py-2">
                        <Bar value={s.value} label={`${s.label} ${s.value === null ? "not measured" : fmt1(s.value)} of 100`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {isSection(mode, "scores") && (
              <Link href={`${basePath}/scores`} className="link mt-3 inline-block text-sm">
                Drivers and confidence for each area
              </Link>
            )}
          </Disclose>
        </section>
      </div>
    </div>
  );
}
