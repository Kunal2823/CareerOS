"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { round, type Evidence, type EvidenceType } from "@/engine";
import { EVIDENCE_TYPE_LABELS, SKILLS, skillName } from "@/data/taxonomy";
import { Bar } from "@/components/ui/charts";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { Empty, ErrorBanner, fmt2, lv10, Notice, PageHead } from "../parts";

const TYPES = Object.keys(EVIDENCE_TYPE_LABELS) as EvidenceType[];

interface Draft {
  skillId: string;
  type: EvidenceType;
  strength: number;
  occurredAt: string;
  title: string;
}

export function EvidenceForm({ initial, submitLabel, onDone }: { initial?: Evidence; submitLabel: string; onDone: () => void }) {
  const { dispatch, now, pending } = useCareer();
  const [d, setD] = useState<Draft>({
    skillId: initial?.skillId ?? "java",
    type: initial?.type ?? "project",
    strength: initial?.strength ?? 0.6,
    occurredAt: initial?.occurredAt ?? now,
    title: initial?.title ?? "",
  });
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = initial
      ? await dispatch({ kind: "editEvidence", targetId: initial.id, data: d })
      : await dispatch({ kind: "addEvidence", data: d });
    if (ok) onDone();
  }

  const uid = initial?.id ?? "new";
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[6px] border border-line bg-raised p-4 md:grid-cols-6">
      <label className="md:col-span-3">
        <span className="label">Title</span>
        <input className="field mt-1" required maxLength={140} value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="For example: Rate limiter for WorkQueue" />
      </label>
      <label className="md:col-span-2">
        <span className="label">Skill</span>
        <select aria-label="Skill" className="field mt-1" value={d.skillId} onChange={(e) => set("skillId", e.target.value)}>
          {SKILLS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Type</span>
        <select aria-label="Type" className="field mt-1" value={d.type} onChange={(e) => set("type", e.target.value as EvidenceType)}>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {EVIDENCE_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
      <label className="md:col-span-3">
        <span className="label">
          Strength <span className="num text-ink">{(d.strength * 10).toFixed(1)} / 10</span>
        </span>
        <input
          type="range"
          min={1}
          max={10}
          step={0.5}
          className="mt-3 w-full"
          value={Math.max(1, d.strength * 10)}
          onChange={(e) => set("strength", Math.round(Number(e.target.value) * 5) / 50)}
          aria-describedby={`strength-help-${uid}`}
        />
        <span id={`strength-help-${uid}`} className="mt-1 block text-xs text-muted">
          How strong the proof is: 3 for a tutorial, 6 for a finished project, 9 for production work.
        </span>
      </label>
      <label className="md:col-span-2">
        <span className="label">Date</span>
        <input type="date" className="field mt-1" required max={now} value={d.occurredAt} onChange={(e) => set("occurredAt", e.target.value)} />
      </label>
      <div className="flex flex-col justify-end">
        <span className="label">Verification</span>
        <span className="mt-1 text-sm">Claimed (weight 0.35)</span>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:col-span-6">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {submitLabel}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancel
        </button>
        <span className="text-xs text-muted">You can only add claimed evidence. Completing an in-app action adds inferred evidence. Nobody can mark their own work as verified.</span>
      </div>
    </form>
  );
}

function EvidenceRow({ e }: { e: Evidence }) {
  const { dispatch, pending, model } = useCareer();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const c = model.levels[e.skillId]?.contributions.find((x) => x.id === e.id);
  if (editing) {
    return (
      <li className="py-3">
        <EvidenceForm initial={e} submitLabel="Save as new version" onDone={() => setEditing(false)} />
      </li>
    );
  }
  return (
    <li className="grid gap-2 py-3 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="font-medium">{e.title ?? e.id}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>{skillName(e.skillId)}</span>
          <span className="tag">{EVIDENCE_TYPE_LABELS[e.type]}</span>
          <span className={`tag ${e.verification === "verified" ? "border-pos/60 text-pos" : ""}`}>{e.verification}</span>
          <span className="num">{e.occurredAt}</span>
          <span className="num">strength {(e.strength * 10).toFixed(1)} / 10</span>
          {c && <span className="num">contributes {round(c.c, 3).toFixed(3)}</span>}
        </p>
      </div>
      <div className="flex gap-2">
        {e.verification === "claimed" && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)} disabled={pending}>
            <Pencil aria-hidden size={13} /> Edit
          </button>
        )}
        {confirming ? (
          <>
            <button
              type="button"
              className="btn btn-sm border-neg/60 text-neg"
              disabled={pending}
              onClick={async () => {
                await dispatch({ kind: "removeEvidence", targetId: e.id });
                setConfirming(false);
              }}
            >
              Confirm remove
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
              Keep
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(true)} disabled={pending} aria-label={`Remove ${e.title ?? e.id}`}>
            <Trash2 aria-hidden size={13} /> Remove
          </button>
        )}
      </div>
    </li>
  );
}

export function Skills() {
  const { model, state } = useCareer();
  const [adding, setAdding] = useState(false);
  const evidenced = Object.values(model.levels).filter((l) => l.level !== null);
  const unknown = SKILLS.filter((s) => model.levels[s.id]?.level === null);
  const byId = new Map(state.evidence.map((e) => [e.id, e]));

  return (
    <div>
      <PageHead title="Skills and evidence" lead="Each level is computed from the active evidence below. Nothing here is typed in by hand.">
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)} disabled={adding}>
          <Plus aria-hidden size={15} /> Add evidence
        </button>
      </PageHead>
      <ErrorBanner />
      {adding && (
        <div className="mb-8">
          <EvidenceForm submitLabel="Add evidence" onDone={() => setAdding(false)} />
        </div>
      )}

      <section aria-labelledby="lv-h" className="mb-10">
        <h2 id="lv-h" className="label mb-3">
          Skill levels, 0 to 10
        </h2>
        {evidenced.length === 0 ? (
          <Empty title="No skill has evidence yet">Add a project, job or course above. A skill with no evidence shows as unknown, not as zero.</Empty>
        ) : (
          <div className="relative overflow-x-auto rounded-[6px] border border-line">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="bg-raised text-left">
                <tr>
                  <th className="label px-3 py-2 font-normal">Skill</th>
                  <th className="label px-3 py-2 text-right font-normal">Level</th>
                  <th className="label w-1/4 px-3 py-2 font-normal">
                    <span className="sr-only">Level bar</span>
                  </th>
                  <th className="label px-3 py-2 text-right font-normal">Confidence</th>
                  <th className="label px-3 py-2 text-right font-normal">Records</th>
                  <th className="label px-3 py-2 text-right font-normal">Newest</th>
                </tr>
              </thead>
              <tbody>
                {evidenced
                  .sort((a, b) => (b.level ?? 0) - (a.level ?? 0))
                  .map((l) => (
                    <tr key={l.skillId} className="border-t border-line align-top">
                      <td className="px-3 py-2">
                        {skillName(l.skillId)}
                        {l.stale && <span className="tag ml-2">stale</span>}
                        <Receipt
                          summary="How"
                          formula={"level = 100 x (1 - product(1 - c))\nc = min(0.95, strength x weight x decay)\ndecay = max(0.25, 0.5 ^ (age days / 540))"}
                          lines={l.contributions.map((c) => ({
                            label: `${byId.get(c.id)?.title ?? c.id}: ${byId.get(c.id)?.strength.toFixed(2)} x ${c.vw.toFixed(2)} x ${c.decay.toFixed(3)} (${c.ageDays} d)`,
                            value: c.c.toFixed(3),
                          }))}
                          notes={[`shown as level / 10: ${lv10(l.level)}`, `confidence = min(1, sum(weight x decay) / 2) = ${fmt2(l.confidence)}`]}
                        />
                      </td>
                      <td className="num px-3 py-2 text-right">{lv10(l.level)}</td>
                      <td className="px-3 py-3">
                        <Bar value={l.level} label={`${skillName(l.skillId)} ${lv10(l.level)} of 10`} />
                      </td>
                      <td className="num px-3 py-2 text-right">{fmt2(l.confidence)}</td>
                      <td className="num px-3 py-2 text-right">{l.evidenceCount}</td>
                      <td className="num px-3 py-2 text-right text-muted">{l.stalenessDays} d ago</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
        {unknown.length > 0 && <p className="mt-3 text-sm text-muted">Unknown (no active evidence): {unknown.map((s) => s.name).join(", ")}.</p>}
      </section>

      <section aria-labelledby="ev-h" className="mb-10">
        <h2 id="ev-h" className="label mb-1">
          Active evidence ({model.active.length})
        </h2>
        <Notice>Edits and removals never overwrite history. An edit adds a new version that supersedes the old one; a removal adds a deletion marker.</Notice>
        {model.active.length === 0 ? (
          <div className="mt-3">
            <Empty title="No evidence yet">Add the strongest thing you have built or done first.</Empty>
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {[...model.active]
              .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : a.occurredAt > b.occurredAt ? -1 : 0))
              .map((e) => (
                <EvidenceRow key={e.id} e={e} />
              ))}
          </ul>
        )}
      </section>

      {model.dropped.length > 0 && (
        <section aria-labelledby="dr-h">
          <h2 id="dr-h" className="label mb-2">
            Inactive records ({model.dropped.length})
          </h2>
          <p className="mb-3 text-sm text-muted">These records are kept for history and never affect any number.</p>
          <ul className="divide-y divide-line rounded-[6px] border border-line font-mono text-xs">
            {model.dropped.map((d) => (
              <li key={`${d.id}-${d.reason}`} className="flex flex-wrap justify-between gap-2 px-3 py-2">
                <span>{byId.get(d.id)?.title ?? d.id}</span>
                <span className="text-muted">
                  {d.reason}: {d.detail}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
