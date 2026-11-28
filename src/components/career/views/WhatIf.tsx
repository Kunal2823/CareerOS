"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { runWhatIf, WHATIF_HIGH_FACTOR, WHATIF_LOW_FACTOR, type EvidenceType, type WhatIfInput } from "@/engine";
import { EVIDENCE_TYPE_LABELS, SKILLS, skillName } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { useCareer } from "../CareerProvider";
import { ChangeNotes, Empty, EstimateTag, lv10, Notice, PageHead } from "../parts";

const TYPES = Object.keys(EVIDENCE_TYPE_LABELS) as EvidenceType[];

export function WhatIf() {
  const { state, model, now } = useCareer();
  const [items, setItems] = useState<WhatIfInput[]>([]);
  const [draft, setDraft] = useState<WhatIfInput>({ skillId: model.gaps[0]?.skillId ?? "aws", type: "project", strength: 0.7 });
  const scenarios = useMemo(() => (items.length ? runWhatIf(engineInput(state, now), model, items) : []), [items, state, now, model]);

  return (
    <div>
      <PageHead
        title="What-if"
        lead="Add hypothetical evidence and see the result from the same engine. Nothing here is saved; your profile is never touched."
      >
        <button type="button" className="btn btn-secondary" onClick={() => setItems([])} disabled={!items.length}>
          <RotateCcw aria-hidden size={15} /> Reset
        </button>
      </PageHead>

      <form
        className="grid gap-4 rounded-[6px] border border-line bg-raised p-4 md:grid-cols-[2fr_1.4fr_2fr_auto] md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (items.length < 8) setItems((xs) => [...xs, draft]);
        }}
      >
        <label>
          <span className="label">Skill</span>
          <select aria-label="Skill" className="field mt-1" value={draft.skillId} onChange={(e) => setDraft({ ...draft, skillId: e.target.value })}>
            {SKILLS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Type</span>
          <select aria-label="Type" className="field mt-1" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as EvidenceType })}>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {EVIDENCE_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">
            Strength <span className="num text-ink">{(draft.strength * 10).toFixed(1)} / 10</span>
          </span>
          <input type="range" min={1} max={10} step={0.5} className="mt-3 w-full" value={Math.max(1, draft.strength * 10)} onChange={(e) => setDraft({ ...draft, strength: Math.round(Number(e.target.value) * 5) / 50 })} />
        </label>
        <button type="submit" className="btn btn-primary" disabled={items.length >= 8}>
          <Plus aria-hidden size={15} /> Add
        </button>
      </form>

      <div className="mt-4">
        <Notice>
          Assumptions: each item is an inferred record dated {now}. Low uses strength x {WHATIF_LOW_FACTOR}, high uses strength x {WHATIF_HIGH_FACTOR}. Up to 8 items.
        </Notice>
      </div>

      {items.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-[6px] border border-line">
          {items.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span>
                {skillName(it.skillId)} <span className="tag ml-1">{EVIDENCE_TYPE_LABELS[it.type]}</span>
                <span className="num ml-2 text-muted">strength {(it.strength * 10).toFixed(1)} / 10</span>
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setItems((xs) => xs.filter((_, j) => j !== i))} aria-label={`Remove hypothetical ${skillName(it.skillId)}`}>
                <Trash2 aria-hidden size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {scenarios.length === 0 ? (
        <div className="mt-8">
          <Empty title="No hypothetical evidence yet">Add an item above. Try your largest gap: {model.gaps[0] ? skillName(model.gaps[0].skillId) : "set a role first"}.</Empty>
        </div>
      ) : (
        <div className="mt-8 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-3">
          <div className="bg-surface p-5">
            <p className="label">Now</p>
            <p className="num mt-2 text-4xl font-semibold">{model.cis.displayable ? model.cis.value : "n/a"}</p>
            <p className="mt-1 text-sm text-muted">coverage {model.cis.confidence.toFixed(2)}</p>
          </div>
          {scenarios.map((s) => (
            <div key={s.label} className="bg-surface p-5">
              <div className="flex items-center justify-between">
                <p className="label">{s.label === "low" ? `Low case, x ${s.factor}` : `High case, x ${s.factor}`}</p>
                <EstimateTag />
              </div>
              <p className="num mt-2 text-4xl font-semibold text-accent">{s.model.cis.displayable ? s.model.cis.value : "n/a"}</p>
              <p className="mt-1 text-sm text-muted">coverage {s.model.cis.confidence.toFixed(2)}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {[...new Set(items.map((i) => i.skillId))].map((id) => (
                  <li key={id} className="flex justify-between gap-2">
                    <span>{skillName(id)}</span>
                    <span className="num text-muted">
                      {lv10(model.levels[id]?.level ?? null)} to {lv10(s.model.levels[id]?.level ?? null)}
                    </span>
                  </li>
                ))}
              </ul>
              <ChangeNotes notes={s.changeNotes} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
