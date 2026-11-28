"use client";

import { useMemo } from "react";
import { Check, Clock } from "lucide-react";
import { rankActions, PREREQ_MIN_LEVEL, type ActionEstimate } from "@/engine";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { ChangeNotes, Empty, ErrorBanner, EstimateTag, fmt2, PageHead } from "../parts";

function Delta({ v }: { v: number }) {
  return (
    <span className={`num ${v > 0 ? "text-pos" : v < 0 ? "text-neg" : ""}`}>
      {v > 0 ? "+" : ""}
      {v.toFixed(2)}
    </span>
  );
}

function CompleteButton({ id }: { id: string }) {
  const { dispatch, pending } = useCareer();
  return (
    <button type="button" className="btn btn-primary" disabled={pending} onClick={() => dispatch({ kind: "completeAction", actionId: id })}>
      <Check aria-hidden size={15} /> Mark as done
    </button>
  );
}

function Card({ e, rank }: { e: ActionEstimate; rank: string }) {
  const { model } = useCareer();
  return (
    <article className="rounded-[6px] border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="label">{rank}</p>
        <EstimateTag />
      </div>
      <h3 className="mt-2 text-lg font-semibold">{e.action.title}</h3>
      <p className="mt-1 text-sm text-muted">{e.action.description}</p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="label">Score change</dt>
          <dd className="mt-1 text-lg">
            <Delta v={e.delta} />
          </dd>
        </div>
        <div>
          <dt className="label">Effort</dt>
          <dd className="num mt-1 flex items-center gap-1 text-lg">
            <Clock aria-hidden size={14} className="text-muted" /> {e.action.effortHours} h
          </dd>
        </div>
        <div>
          <dt className="label">Per hour</dt>
          <dd className="num mt-1 text-lg">{fmt2(e.perHour)}</dd>
        </div>
      </dl>
      <ChangeNotes notes={e.changeNotes} />
      <Receipt
        formula={"Adds one hypothetical inferred record dated today and reruns the same engine.\ndelta = CIS after - CIS before (unrounded), ranked by delta / effort hours."}
        lines={[
          { label: "Skill", value: skillName(e.action.skillId) },
          { label: "Evidence type", value: e.action.evidenceType },
          { label: "Strength x inferred weight", value: `${e.action.strength.toFixed(2)} x 0.60` },
          { label: "Score before (unrounded)", value: model.cis.raw?.toFixed(2) ?? "n/a" },
          { label: "Score after (rounded)", value: e.cisAfter === null ? "n/a" : String(e.cisAfter) },
          { label: "Prerequisites", value: e.action.prereqSkills.length ? e.action.prereqSkills.map(skillName).join(", ") : "none" },
        ]}
      />
    </article>
  );
}

export function NextAction() {
  const { state, model, now, mode } = useCareer();
  const r = useMemo(() => rankActions(engineInput(state, now), model, ACTIONS), [state, now, model]);
  const weekly = state.profile.weeklyHours;

  return (
    <div>
      <PageHead
        title="Next action"
        lead={`Catalog actions ranked by estimated score change per hour of effort. Eligible when every prerequisite skill is at ${PREREQ_MIN_LEVEL} or more and the effort fits in two weeks at ${weekly ?? "your"} hours per week.`}
      />
      <ErrorBanner />
      {!weekly && <Empty title="Weekly hours not set">Set them on the Profile page so actions can be sized to your time.</Empty>}
      {r.winner ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card e={r.winner} rank="Ranked first" />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CompleteButton id={r.winner.action.id} />
              <span className="text-sm text-muted">Adds one inferred record and a score snapshot. There is no undo{mode === "demo" ? "; Reset Demo restores the sample" : ""}.</span>
            </div>
          </div>
          <div className="lg:col-span-5">
            {r.runnerUp ? <Card e={r.runnerUp} rank="Runner-up" /> : <Empty title="No runner-up">Only one action is eligible.</Empty>}
            {r.why && (
              <p className="mt-4 border-l-2 border-accent pl-3 text-sm">
                <span className="label block">Why the first beats the second</span>
                {r.why}
              </p>
            )}
          </div>
        </div>
      ) : (
        weekly && <Empty title="No eligible action">Everything is either done or blocked. See the lists below.</Empty>
      )}

      {r.ranked.length > 2 && (
        <section className="mt-10" aria-labelledby="all-h">
          <h2 id="all-h" className="label mb-3">
            Full ranking
          </h2>
          <div className="relative overflow-x-auto rounded-[6px] border border-line">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-raised text-left">
                <tr>
                  <th className="label px-3 py-2 font-normal">#</th>
                  <th className="label px-3 py-2 font-normal">Action</th>
                  <th className="label px-3 py-2 text-right font-normal">Change</th>
                  <th className="label px-3 py-2 text-right font-normal">Hours</th>
                  <th className="label px-3 py-2 text-right font-normal">Per hour</th>
                </tr>
              </thead>
              <tbody>
                {r.ranked.map((e, i) => (
                  <tr key={e.action.id} className="border-t border-line">
                    <td className="num px-3 py-2 text-muted">{i + 1}</td>
                    <td className="px-3 py-2">{e.action.title}</td>
                    <td className="px-3 py-2 text-right">
                      <Delta v={e.delta} />
                    </td>
                    <td className="num px-3 py-2 text-right">{e.action.effortHours}</td>
                    <td className="num px-3 py-2 text-right">{fmt2(e.perHour)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(r.excluded.length > 0 || r.completed.length > 0) && (
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          {r.excluded.length > 0 && (
            <div>
              <h2 className="label mb-2">Not eligible</h2>
              <ul className="space-y-2 text-sm">
                {r.excluded.map((x) => (
                  <li key={x.action.id}>
                    {x.action.title}
                    <span className="block text-muted">{x.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {r.completed.length > 0 && (
            <div>
              <h2 className="label mb-2">Completed</h2>
              <ul className="space-y-2 text-sm">
                {r.completed.map((a) => (
                  <li key={a.id} className="flex items-center gap-2">
                    <Check aria-hidden size={14} className="text-pos" /> {a.title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
