"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { rankActions } from "@/engine";
import { ACTIONS, ROLES, SKILLS, skillName } from "@/data/taxonomy";
import { HOW, HOW_LABEL, previewState, WHEN, WHEN_LABEL, type OnboardingInput } from "@/lib/career/onboarding";
import { engineInput, modelOf } from "@/lib/career/reducer";
import { onboardAction } from "@/server/actions";
import { gap10, lv10 } from "@/components/career/parts";

type Pick = OnboardingInput["skills"][number];

export function Onboarding({ now, initialName }: { now: string; initialName: string }) {
  const router = useRouter();
  const [input, setInput] = useState<OnboardingInput>({ displayName: initialName, targetRoleId: "backend-swe", weeklyHours: 8, skills: [], project: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => {
    const s = previewState(input, now);
    const m = modelOf(s, now);
    return { m, next: rankActions(engineInput(s, now), m, ACTIONS) };
  }, [input, now]);

  const picked = new Map(input.skills.map((s) => [s.skillId, s]));
  const setSkill = (id: string, p: Pick | null) =>
    setInput((x) => ({ ...x, skills: p ? [...x.skills.filter((s) => s.skillId !== id), p] : x.skills.filter((s) => s.skillId !== id) }));

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:px-8 lg:grid-cols-12">
      <form
        className="space-y-10 lg:col-span-7"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError(null);
          const res = await onboardAction(input);
          if (!res.ok) {
            setBusy(false);
            return setError(res.error ?? "Setup could not be saved.");
          }
          router.replace("/app");
          router.refresh();
        }}
      >
        <header>
          <p className="label">Set up, about 2 minutes</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tell CareerOS where you are and where you want to go.</h1>
          <p className="mt-2 text-muted">Everything here becomes ordinary claimed evidence and profile fields. You can edit or remove any of it later.</p>
        </header>

        <fieldset>
          <legend className="font-semibold">1. Target role</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label key={r.id} className={`cursor-pointer rounded-[6px] border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${input.targetRoleId === r.id ? "border-accent bg-raised" : "border-line hover:border-muted"}`}>
                <input type="radio" name="role" className="sr-only" checked={input.targetRoleId === r.id} onChange={() => setInput({ ...input, targetRoleId: r.id })} />
                <span className="block font-medium">{r.name}</span>
                <span className="mt-1 block text-sm text-muted">{r.summary}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="font-semibold">2. Hours per week for career work</span>
            <input type="number" min={1} max={60} required className="field mt-2" value={input.weeklyHours} onChange={(e) => setInput({ ...input, weeklyHours: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })} />
            <span className="mt-1 block text-xs text-muted">Actions longer than two weeks of this are not suggested.</span>
          </label>
          <label>
            <span className="font-semibold">Name to show</span>
            <input className="field mt-2" maxLength={80} value={input.displayName} onChange={(e) => setInput({ ...input, displayName: e.target.value })} />
          </label>
        </div>

        <fieldset>
          <legend className="font-semibold">3. Skills you have used</legend>
          <p className="mt-1 text-sm text-muted">Tick a skill, then say how and when. Each becomes one claimed record.</p>
          <ul className="mt-3 divide-y divide-line rounded-[6px] border border-line">
            {SKILLS.map((s) => {
              const p = picked.get(s.id);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                  <label className="flex min-h-9 flex-1 items-center gap-2">
                    <input type="checkbox" checked={!!p} onChange={(e) => setSkill(s.id, e.target.checked ? { skillId: s.id, how: "project", when: "recent" } : null)} className="size-4 accent-[var(--color-accent)]" />
                    {s.name}
                  </label>
                  {p && (
                    <div className="flex gap-2">
                      <select aria-label={`How you used ${s.name}`} className="field min-h-9 py-1" value={p.how} onChange={(e) => setSkill(s.id, { ...p, how: e.target.value as Pick["how"] })}>
                        {(Object.keys(HOW) as Pick["how"][]).map((h) => (
                          <option key={h} value={h}>
                            {HOW_LABEL[h]}
                          </option>
                        ))}
                      </select>
                      <select aria-label={`When you used ${s.name}`} className="field min-h-9 py-1" value={p.when} onChange={(e) => setSkill(s.id, { ...p, when: e.target.value as Pick["when"] })}>
                        {(Object.keys(WHEN) as Pick["when"][]).map((w) => (
                          <option key={w} value={w}>
                            {WHEN_LABEL[w]}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">4. First project (optional)</legend>
          {input.project ? (
            <div className="mt-3 space-y-3 rounded-[6px] border border-line p-3">
              <label className="block">
                <span className="label">Name</span>
                <input className="field mt-1" required maxLength={80} value={input.project.name} onChange={(e) => setInput({ ...input, project: { ...input.project!, name: e.target.value } })} />
              </label>
              <label className="block">
                <span className="label">What it does, with a number if you have one</span>
                <textarea className="field mt-1 min-h-20" maxLength={2000} value={input.project.description} onChange={(e) => setInput({ ...input, project: { ...input.project!, description: e.target.value } })} />
              </label>
              <div>
                <span className="label">Skills it used</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SKILLS.map((s) => {
                    const on = input.project!.skillIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        className={`btn btn-sm ${on ? "border-accent text-ink" : "btn-ghost border-line"}`}
                        onClick={() =>
                          setInput({ ...input, project: { ...input.project!, skillIds: on ? input.project!.skillIds.filter((x) => x !== s.id) : [...input.project!.skillIds, s.id] } })
                        }
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInput({ ...input, project: null })}>
                Skip the project
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary mt-3" onClick={() => setInput({ ...input, project: { name: "", description: "", skillIds: [] } })}>
              Add a project
            </button>
          )}
        </fieldset>

        {error && (
          <p role="alert" className="rounded-[6px] border border-neg/50 bg-raised p-3 text-sm">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy || (input.project !== null && (!input.project.name.trim() || input.project.skillIds.length === 0))}>
          {busy ? "Saving" : "Save and open my overview"}
        </button>
      </form>

      <aside className="lg:col-span-5" aria-label="Live preview">
        <div className="sticky top-6 rounded-[6px] border border-line bg-surface p-5">
          <p className="label">Preview, computed as you type</p>
          <p className="mt-3 text-sm text-muted">Career Intelligence Score</p>
          <p className="text-4xl font-semibold text-accent">{preview.m.cis.displayable ? <span className="num">{preview.m.cis.value}</span> : <span className="text-xl text-ink">Not enough evidence</span>}</p>
          <p className="num mt-1 text-sm text-muted">coverage {preview.m.cis.confidence.toFixed(2)}</p>
          <p className="label mt-5">Largest gaps</p>
          <ul className="mt-2 space-y-1 text-sm">
            {preview.m.gaps.slice(0, 3).map((g) => (
              <li key={g.skillId} className="flex justify-between gap-2">
                <span>{skillName(g.skillId)}</span>
                <span className="num text-muted">
                  {g.noEvidence ? "no evidence" : lv10(g.level)} of {lv10(g.required)}, gap {gap10(g.gap)}
                </span>
              </li>
            ))}
          </ul>
          <p className="label mt-5">First suggested action</p>
          <p className="mt-1 text-sm">{preview.next.winner ? preview.next.winner.action.title : "None yet"}</p>
        </div>
      </aside>
    </div>
  );
}
