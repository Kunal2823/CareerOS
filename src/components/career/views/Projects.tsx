"use client";

import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { projectSignal } from "@/engine";
import { SKILLS, skillName } from "@/data/taxonomy";
import type { ProjectData } from "@/data/seed";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { Empty, ErrorBanner, fmt1, fmt2, Notice, PageHead } from "../parts";

function ProjectForm({ initial, onDone }: { initial?: ProjectData; onDone: () => void }) {
  const { dispatch, pending } = useCareer();
  const [skills, setSkills] = useState<string[]>(initial?.skillIds ?? []);
  return (
    <form
      className="space-y-3 rounded-[6px] border border-line bg-raised p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const ok = await dispatch({
          kind: "upsertProject",
          data: {
            id: initial?.id ?? null,
            name: String(f.get("name") ?? ""),
            description: String(f.get("description") ?? "").trim() || null,
            url: String(f.get("url") ?? "").trim() || null,
            skillIds: skills,
          },
        });
        if (ok) onDone();
      }}
    >
      <label className="block">
        <span className="label">Name</span>
        <input name="name" required maxLength={80} className="field mt-1" defaultValue={initial?.name} />
      </label>
      <label className="block">
        <span className="label">What it does and how well, with numbers if you have them</span>
        <textarea name="description" maxLength={2000} className="field mt-1 min-h-24" defaultValue={initial?.description ?? ""} />
      </label>
      <label className="block">
        <span className="label">Public link (optional)</span>
        <input name="url" type="url" maxLength={300} className="field mt-1" defaultValue={initial?.url ?? ""} placeholder="https://" />
      </label>
      <fieldset>
        <legend className="label">Skills used</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.map((s) => {
            const on = skills.includes(s.id);
            return (
              <button key={s.id} type="button" aria-pressed={on} className={`btn btn-sm ${on ? "border-accent text-ink" : "btn-ghost border-line"}`} onClick={() => setSkills(on ? skills.filter((x) => x !== s.id) : [...skills, s.id])}>
                {s.name}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {initial ? "Save project" : "Add project"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProjectCard({ p }: { p: ProjectData }) {
  const { model, dispatch, pending } = useCareer();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const sig = projectSignal(p, model);
  if (editing) return <ProjectForm initial={p} onDone={() => setEditing(false)} />;
  return (
    <article className="grid gap-4 rounded-[6px] border border-line bg-surface p-5 md:grid-cols-[1fr_200px]">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          {p.name}
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" className="text-muted hover:text-ink" aria-label={`Open ${p.name} in a new tab`}>
              <ExternalLink aria-hidden size={15} />
            </a>
          )}
        </h3>
        {p.description && <p className="mt-1 whitespace-pre-line text-sm text-muted">{p.description}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.skillIds.map((s) => (
            <span key={s} className="tag">
              {skillName(s)}
            </span>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)} disabled={pending}>
            <Pencil aria-hidden size={13} /> Edit
          </button>
          {confirm ? (
            <>
              <button type="button" className="btn btn-sm border-neg/60 text-neg" disabled={pending} onClick={() => dispatch({ kind: "removeProject", id: p.id })}>
                Confirm remove
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>
                Keep
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(true)} disabled={pending}>
              <Trash2 aria-hidden size={13} /> Remove
            </button>
          )}
        </div>
      </div>
      <div className="border-t border-line pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
        <p className="label">Project signal</p>
        <p className="num mt-1 text-3xl font-semibold">{fmt1(sig.value)}</p>
        <p className="num text-xs text-muted">confidence {fmt2(sig.confidence)}</p>
        <Receipt summary="Factors" formula={sig.explanation} lines={sig.factors.map((f) => ({ label: `${f.label}: ${f.note}`, value: `${fmt1(f.value)} / ${f.max}` }))} />
      </div>
    </article>
  );
}

export function Projects() {
  const { state } = useCareer();
  const [adding, setAdding] = useState(false);
  return (
    <div>
      <PageHead title="Projects" lead="What you built, scored by a transparent text heuristic. Projects count toward Profile Strength; add evidence records for the skills they prove.">
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)} disabled={adding}>
          <Plus aria-hidden size={15} /> Add project
        </button>
      </PageHead>
      <ErrorBanner />
      <div className="mb-6">
        <Notice>No code or repository is fetched or inspected. The signal reads only what you type here.</Notice>
      </div>
      <div className="space-y-4">
        {adding && <ProjectForm onDone={() => setAdding(false)} />}
        {state.projects.length === 0 && !adding ? (
          <Empty title="No projects yet">Add the project you would talk about first in an interview. A measured result in the description raises its signal.</Empty>
        ) : (
          state.projects.map((p) => <ProjectCard key={p.id} p={p} />)
        )}
      </div>
    </div>
  );
}
