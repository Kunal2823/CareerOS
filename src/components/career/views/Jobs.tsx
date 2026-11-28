"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Kanban, Search } from "lucide-react";
import { jobFit } from "@/engine";
import { SAMPLE_JOBS } from "@/data/jobs";
import { skillName } from "@/data/taxonomy";
import { Bar } from "@/components/ui/charts";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { Empty, ErrorBanner, fmt1, lv10, PageHead } from "../parts";

type Sort = "fit" | "recent";

export function Jobs() {
  const { state, model, dispatch, pending, basePath } = useCareer();
  const [q, setQ] = useState("");
  const [remote, setRemote] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState<Sort>("fit");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SAMPLE_JOBS.map((j) => ({ job: j, fit: jobFit(j.requirements, model.levels) }))
      .filter(({ job }) => !needle || `${job.title} ${job.company} ${job.summary} ${job.location} ${job.requirements.map((r) => skillName(r.skillId)).join(" ")}`.toLowerCase().includes(needle))
      .filter(({ job }) => !remote || job.remote)
      .filter(({ job }) => !level || job.level === level)
      .filter(({ job }) => !savedOnly || state.savedJobIds.includes(job.id))
      .sort((a, b) => (sort === "fit" ? b.fit.fit - a.fit.fit : a.job.postedAt < b.job.postedAt ? 1 : -1) || (a.job.id < b.job.id ? -1 : 1));
  }, [q, remote, level, savedOnly, sort, model.levels, state.savedJobIds]);

  return (
    <div>
      <PageHead title="Sample jobs" lead="Sample jobs, not live listings. Every company here is invented. Fit uses your computed levels against each listing's requirements." />
      <ErrorBanner />
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
        <label className="relative block">
          <span className="label">Search</span>
          <Search aria-hidden size={15} className="pointer-events-none absolute bottom-3 left-3 text-muted" />
          <input type="search" className="field mt-1 pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, company, skill" />
        </label>
        <label className="block">
          <span className="label">Level</span>
          <select className="field mt-1" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Any</option>
            <option>Intern</option>
            <option>Junior</option>
            <option>Mid</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Sort</span>
          <select className="field mt-1" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="fit">Best fit</option>
            <option value="recent">Most recent</option>
          </select>
        </label>
        <div className="flex gap-4 pb-2.5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="size-4 accent-[var(--color-accent)]" /> Remote
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} className="size-4 accent-[var(--color-accent)]" /> Saved
          </label>
        </div>
      </div>
      <p role="status" className="mb-3 text-sm text-muted">
        {rows.length} of {SAMPLE_JOBS.length} sample jobs
      </p>

      {rows.length === 0 ? (
        <Empty title="No sample job matches">Clear the search or a filter.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map(({ job, fit }) => {
            const saved = state.savedJobIds.includes(job.id);
            const tracked = state.applications.some((a) => a.jobId === job.id);
            return (
              <li key={job.id} className="grid gap-4 rounded-[6px] border border-line bg-surface p-5 md:grid-cols-[1fr_220px]">
                <div className="min-w-0">
                  <p className="text-xs text-muted">
                    {job.company} <span className="tag ml-1">sample</span>
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{job.title}</h3>
                  <p className="text-sm text-muted">
                    {job.location}
                    {job.remote ? ", remote" : ""}, {job.level}, posted <span className="num">{job.postedAt}</span>
                  </p>
                  <p className="mt-2 text-sm">{job.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-secondary btn-sm" aria-pressed={saved} disabled={pending} onClick={() => dispatch({ kind: "toggleSavedJob", jobId: job.id })}>
                      {saved ? <BookmarkCheck aria-hidden size={14} className="text-accent" /> : <Bookmark aria-hidden size={14} />} {saved ? "Saved" : "Save"}
                    </button>
                    {tracked ? (
                      <Link href={`${basePath}/applications`} className="btn btn-ghost btn-sm">
                        <Kanban aria-hidden size={14} /> In your pipeline
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={pending}
                        onClick={() => dispatch({ kind: "upsertApplication", data: { jobId: job.id, stage: "interested", notes: "", reminderAt: null } })}
                      >
                        <Kanban aria-hidden size={14} /> Track in pipeline
                      </button>
                    )}
                  </div>
                </div>
                <div className="border-t border-line pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
                  <p className="label">Career fit</p>
                  <p className="num mt-1 text-3xl font-semibold text-accent">{fmt1(fit.fit)}</p>
                  {fit.unknown.length > 0 && <p className="text-xs text-muted">No evidence for {fit.unknown.map(skillName).join(", ")}</p>}
                  <Receipt
                    summary="Per skill"
                    formula="fit = 100 x sum(importance x min(level, required)) / sum(importance x required)"
                    lines={fit.breakdown.map((b) => ({ label: `${skillName(b.skillId)}: min(${lv10(b.level ?? 0)}, ${lv10(b.required)}) x ${b.importance}`, value: (b.met * b.importance).toFixed(1), muted: b.level === null }))}
                  />
                  <div className="mt-2">
                    <Bar value={fit.fit} label={`Fit ${fmt1(fit.fit)} of 100`} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
