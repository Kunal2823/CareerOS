"use client";

import { useMemo } from "react";
import { DEMO_NOW, rankActions, runWhatIf } from "@/engine";
import { seedState } from "@/data/seed";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput, modelOf } from "@/lib/career/reducer";
import { Bar } from "@/components/ui/charts";
import { ChangeNotes, EstimateTag, fmt2, lv10 } from "@/components/career/parts";

/** Four product areas rendered from the live engine on the sample profile. */
export function LiveAreas() {
  const state = useMemo(() => seedState(), []);
  const input = useMemo(() => engineInput(state, DEMO_NOW), [state]);
  const model = useMemo(() => modelOf(state, DEMO_NOW), [state]);
  const next = useMemo(() => rankActions(input, model, ACTIONS), [input, model]);
  const whatIf = useMemo(() => runWhatIf(input, model, [{ skillId: "aws", type: "project", strength: 0.7 }]), [input, model]);
  const levels = Object.values(model.levels)
    .filter((l) => l.level !== null)
    .sort((a, b) => (b.level ?? 0) - (a.level ?? 0))
    .slice(0, 5);
  const high = whatIf[1]!;

  return (
    <div className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-2">
      <article className="bg-surface p-5">
        <h3 className="font-semibold">Evidence becomes skill levels</h3>
        <p className="mt-1 text-sm text-muted">Each record adds to a level, weighted by verification and age.</p>
        <ul className="mt-4 space-y-2.5">
          {levels.map((l) => (
            <li key={l.skillId}>
              <div className="flex justify-between text-sm">
                <span>{skillName(l.skillId)}</span>
                <span className="num text-muted">
                  {lv10(l.level)}, confidence {fmt2(l.confidence)}
                </span>
              </div>
              <Bar value={l.level} label={`${skillName(l.skillId)} ${lv10(l.level)} of 10`} />
            </li>
          ))}
        </ul>
      </article>
      <article className="bg-surface p-5">
        <h3 className="font-semibold">Gaps against a target role</h3>
        <p className="mt-1 text-sm text-muted">Backend Software Engineer. The marker is the requirement.</p>
        <ul className="mt-4 space-y-2.5">
          {model.gaps.slice(0, 5).map((g) => (
            <li key={g.skillId}>
              <div className="flex justify-between text-sm">
                <span>
                  {skillName(g.skillId)}
                  {g.stale && <span className="tag ml-2">stale</span>}
                </span>
                <span className="num text-muted">
                  {lv10(g.level)} of {lv10(g.required)}
                </span>
              </div>
              <Bar value={g.level ?? 0} target={g.required} label={`${skillName(g.skillId)} ${lv10(g.level)} against ${lv10(g.required)}`} />
            </li>
          ))}
        </ul>
      </article>
      <article className="bg-surface p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">One ranked next action</h3>
          <EstimateTag />
        </div>
        {next.winner && (
          <>
            <p className="mt-3 text-lg">{next.winner.action.title}</p>
            <p className="num mt-1 text-sm text-muted">
              {next.winner.delta >= 0 ? "+" : ""}
              {next.winner.delta.toFixed(2)} points in {next.winner.action.effortHours} h, {fmt2(next.winner.perHour)} per hour
            </p>
            {next.why && <p className="mt-3 text-sm">{next.why}</p>}
          </>
        )}
      </article>
      <article className="bg-surface p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">What-if, without touching your data</h3>
          <EstimateTag />
        </div>
        <p className="mt-1 text-sm text-muted">Hypothetical: one AWS project, strength 0.70.</p>
        <p className="num mt-3 text-lg">
          {model.cis.value} to <span className="text-accent">{high.model.cis.value}</span>
        </p>
        <ChangeNotes notes={high.changeNotes.slice(0, 2)} />
      </article>
    </div>
  );
}
