"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { momentum, rankActions, round, SUBSCORE_IDS } from "@/engine";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { Bar, Sparkline } from "@/components/ui/charts";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { isSection } from "../nav";
import { ChangeNotes, CisFigure, Empty, EstimateTag, fmt1, fmt2, lv10, PageHead } from "../parts";

export function Dashboard() {
  const { state, model, now, basePath, mode } = useCareer();
  const next = useMemo(() => rankActions(engineInput(state, now), model, ACTIONS), [state, now, model]);
  const mom = momentum(state.snapshots);
  const topGaps = model.gaps.filter((g) => g.gap > 0).slice(0, 4);

  return (
    <div>
      <PageHead
        title={state.profile.displayName ? `Overview for ${state.profile.displayName}` : "Overview"}
        lead={model.role ? `Target role: ${model.role.name}. Figures as of ${now}.` : "Set a target role to see gaps and alignment."}
      />
      <div className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line lg:grid-cols-12">
        <section className="bg-surface p-6 lg:col-span-5" aria-labelledby="cis-h">
          <h2 id="cis-h" className="sr-only">Score</h2>
          <CisFigure model={model} />
          <div className="mt-6 border-t border-line pt-4">
            <p className="label">Momentum</p>
            {mom.hasTrend ? (
              <div className="mt-2 flex items-center gap-4">
                <Sparkline points={mom.points.map((p) => p.cis)} label={`Score from ${mom.first!.cis} on ${mom.first!.at} to ${mom.last!.cis} on ${mom.last!.at}`} />
                <p className="text-sm text-muted">
                  <span className={`num ${mom.change! >= 0 ? "text-pos" : "text-neg"}`}>
                    {mom.change! >= 0 ? "+" : ""}
                    {mom.change}
                  </span>{" "}
                  since {mom.first!.at}, {mom.points.length} snapshots
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-muted">No trend yet. A snapshot is saved each time you complete an action.</p>
            )}
          </div>
        </section>

        <section className="bg-surface p-6 lg:col-span-7" aria-labelledby="sub-h">
          <h2 id="sub-h" className="label">Seven subscores</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="sr-only">
              <tr>
                <th>Subscore</th>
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
              Drivers and confidence for each subscore
            </Link>
          )}
        </section>

        <section className="bg-surface p-6 lg:col-span-7" aria-labelledby="na-h">
          <div className="flex items-center justify-between gap-3">
            <h2 id="na-h" className="label">Best next action</h2>
            <EstimateTag />
          </div>
          {next.winner ? (
            <div className="mt-3">
              <p className="text-xl font-semibold">{next.winner.action.title}</p>
              <p className="mt-1 text-sm text-muted">{next.winner.action.description}</p>
              <dl className="mt-4 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="label">Score change</dt>
                  <dd className="num mt-1 text-lg">
                    {next.winner.delta >= 0 ? "+" : ""}
                    {next.winner.delta.toFixed(2)}
                  </dd>
                </div>
                <div>
                  <dt className="label">Effort</dt>
                  <dd className="num mt-1 flex items-center gap-1 text-lg">
                    <Clock aria-hidden size={14} className="text-muted" />
                    {next.winner.action.effortHours} h
                  </dd>
                </div>
                <div>
                  <dt className="label">Per hour</dt>
                  <dd className="num mt-1 text-lg text-accent">{fmt2(next.winner.perHour)}</dd>
                </div>
              </dl>
              {next.why && <p className="mt-3 text-sm">{next.runnerUp ? `Why not ${next.runnerUp.action.title}: ` : ""}{next.why}</p>}
              <ChangeNotes notes={next.winner.changeNotes} />
              <Link href={`${basePath}/next`} className="btn btn-secondary mt-4">
                Open next action <ArrowRight aria-hidden size={15} />
              </Link>
            </div>
          ) : (
            <Empty title="No eligible action">
              {state.profile.weeklyHours ? "Every catalog action is completed or blocked by a prerequisite." : "Set your weekly hours so actions can be sized to your time."}
            </Empty>
          )}
        </section>

        <section className="bg-surface p-6 lg:col-span-5" aria-labelledby="gap-h">
          <h2 id="gap-h" className="label">Largest gaps</h2>
          {topGaps.length ? (
            <ul className="mt-3 space-y-3">
              {topGaps.map((g) => (
                <li key={g.skillId}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span>
                      {skillName(g.skillId)}
                      {g.noEvidence && <span className="tag ml-2">no evidence</span>}
                      {g.stale && <span className="tag ml-2">stale</span>}
                    </span>
                    <span className="num text-muted">
                      {lv10(g.level)} / {lv10(g.required)}
                    </span>
                  </div>
                  <Bar value={g.level ?? 0} target={g.required} label={`${skillName(g.skillId)} level ${lv10(g.level)}, required ${lv10(g.required)}`} />
                </li>
              ))}
            </ul>
          ) : (
            <Empty title={model.role ? "No gaps for this role" : "No target role"}>{model.role ? null : "Pick a role on the Role and gaps page."}</Empty>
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
        </section>
      </div>
    </div>
  );
}
