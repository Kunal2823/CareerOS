"use client";

import { useMemo, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { DEMO_NOW, rankActions, type Evidence } from "@/engine";
import { seedState } from "@/data/seed";
import { ACTIONS, skillName } from "@/data/taxonomy";
import { engineInput, modelOf } from "@/lib/career/reducer";
import { Num } from "@/components/ui/Num";
import { Receipt } from "@/components/ui/Receipt";
import { cisReceiptLines, gap10, lv10 } from "@/components/career/parts";

const SHOWN = ["ev_s01", "ev_s04", "ev_s07", "ev_s14", "ev_s15", "ev_s18"];

/** Hero panel: the real engine on the sample profile, server-rendered with its initial state. */
export function EnginePanel() {
  const [state, setState] = useState(seedState);
  const model = useMemo(() => modelOf(state, DEMO_NOW), [state]);
  const next = useMemo(() => rankActions(engineInput(state, DEMO_NOW), model, ACTIONS), [state, model]);
  const shown = SHOWN.map((id) => state.evidence.find((e) => e.id === id)).filter((e): e is Evidence => !!e);
  const hidden = state.evidence.length - shown.length;
  const top = model.gaps[0];

  const patch = (id: string, p: Partial<Evidence>) => setState((s) => ({ ...s, evidence: s.evidence.map((e) => (e.id === id ? { ...e, ...p } : e)) }));

  return (
    <section aria-label="Live engine on the sample profile" className="rounded-[6px] border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <p className="label">Sample profile, runs in your browser</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setState(seedState())} aria-label="Reset the sample profile">
          <RotateCcw aria-hidden size={13} /> Reset
        </button>
      </div>
      <div className="grid md:grid-cols-[1.15fr_1fr]">
        <ul className="divide-y divide-line border-b border-line md:border-b-0 md:border-r">
          {shown.map((e) => (
            <li key={e.id} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{skillName(e.skillId)}</p>
                  <p className="truncate text-xs text-muted">
                    {e.title}, <span className="num">{e.occurredAt}</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm -mr-2 -mt-1 px-2"
                  onClick={() => setState((s) => ({ ...s, evidence: s.evidence.filter((x) => x.id !== e.id) }))}
                  aria-label={`Remove ${skillName(e.skillId)} evidence`}
                >
                  <X aria-hidden size={14} />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <label className="flex flex-1 items-center gap-2">
                  <span className="sr-only">Strength for {skillName(e.skillId)}</span>
                  <input type="range" min={0.05} max={1} step={0.05} value={e.strength} className="w-full" onChange={(ev) => patch(e.id, { strength: Number(ev.target.value) })} />
                  <span className="num w-9 text-right text-xs">{e.strength.toFixed(2)}</span>
                </label>
                {e.verification === "verified" ? (
                  <span className="tag border-pos/60 text-pos">verified</span>
                ) : (
                  <div role="group" aria-label={`Verification for ${skillName(e.skillId)}`} className="flex overflow-hidden rounded-[6px] border border-line text-[11px]">
                    {(["claimed", "inferred"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={e.verification === v}
                        onClick={() => patch(e.id, { verification: v })}
                        className={`min-h-7 px-2 font-mono transition-colors ${e.verification === v ? "bg-raised text-ink" : "text-muted hover:text-ink"}`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
          <li className="px-4 py-2.5 text-xs text-muted">{hidden} more records in the sample are included in every figure.</li>
        </ul>

        <div className="flex flex-col gap-5 p-4">
          <div>
            <p className="label">Career Intelligence Score</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-accent">
              {model.cis.displayable ? <Num value={model.cis.value} /> : <span className="text-2xl text-ink">Not enough evidence</span>}
            </p>
            <p className="mt-1 text-xs text-muted">
              coverage <span className="num text-ink">{model.cis.confidence.toFixed(2)}</span>, target Backend Software Engineer
            </p>
          </div>
          <div>
            <p className="label">Top gap</p>
            {top ? (
              <p className="mt-1 text-sm">
                {skillName(top.skillId)}{" "}
                <span className="num text-muted">
                  {lv10(top.level)} of {lv10(top.required)}, weighted gap {gap10(top.gap)}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted">None</p>
            )}
          </div>
          <div>
            <p className="label">Next action, estimate</p>
            {next.winner ? (
              <p className="mt-1 text-sm">
                {next.winner.action.title}{" "}
                <span className="num text-muted">
                  {next.winner.delta >= 0 ? "+" : ""}
                  {next.winner.delta.toFixed(2)} in {next.winner.action.effortHours} h
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted">No eligible action</p>
            )}
          </div>
          <Receipt
            formula={"CIS = round(10 x sum(w x subscore) / sum(w)), measured subscores only"}
            lines={[...cisReceiptLines(model.cis), { label: "coverage", value: model.cis.confidence.toFixed(2) }]}
          />
        </div>
      </div>
    </section>
  );
}
