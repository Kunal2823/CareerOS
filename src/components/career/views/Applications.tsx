"use client";

import Link from "next/link";
import { useState } from "react";
import { BellRing, Trash2 } from "lucide-react";
import { SAMPLE_JOBS } from "@/data/jobs";
import { STAGES, type ApplicationData, type ApplicationStage } from "@/data/seed";
import { useCareer } from "../CareerProvider";
import { Empty, ErrorBanner, Notice, PageHead } from "../parts";

const STAGE_LABEL: Record<ApplicationStage, string> = { interested: "Interested", applied: "Applied", interview: "Interview", offer: "Offer", closed: "Closed" };

function Card({ a }: { a: ApplicationData }) {
  const { dispatch, pending, now } = useCareer();
  const job = SAMPLE_JOBS.find((j) => j.id === a.jobId);
  const [notes, setNotes] = useState(a.notes);
  const [confirm, setConfirm] = useState(false);
  if (!job) return null;
  const due = a.reminderAt !== null && a.reminderAt <= now;
  const save = (patch: Partial<ApplicationData>) => dispatch({ kind: "upsertApplication", data: { jobId: a.jobId, stage: a.stage, notes: a.notes, reminderAt: a.reminderAt, ...patch } });
  return (
    <li className="rounded-[6px] border border-line bg-surface p-3 text-sm">
      <p className="font-medium">{job.title}</p>
      <p className="text-xs text-muted">{job.company} (sample)</p>
      {due && (
        <p className="mt-2 flex items-center gap-1 text-xs text-accent">
          <BellRing aria-hidden size={13} /> Reminder due {a.reminderAt}
        </p>
      )}
      <label className="mt-3 block">
        <span className="label">Stage</span>
        <select className="field mt-1 min-h-9 py-1" value={a.stage} disabled={pending} onChange={(e) => save({ stage: e.target.value as ApplicationStage })}>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_LABEL[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-2 block">
        <span className="label">Reminder</span>
        <input type="date" className="field mt-1 min-h-9 py-1" value={a.reminderAt ?? ""} disabled={pending} onChange={(e) => save({ reminderAt: e.target.value || null })} />
      </label>
      <label className="mt-2 block">
        <span className="label">Notes</span>
        <textarea className="field mt-1 min-h-16" maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== a.notes && save({ notes })} />
      </label>
      <div className="mt-2">
        {confirm ? (
          <span className="flex gap-2">
            <button type="button" className="btn btn-sm border-neg/60 text-neg" disabled={pending} onClick={() => dispatch({ kind: "removeApplication", jobId: a.jobId })}>
              Confirm remove
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>
              Keep
            </button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(true)} aria-label={`Remove ${job.title} from pipeline`}>
            <Trash2 aria-hidden size={13} /> Remove
          </button>
        )}
      </div>
    </li>
  );
}

export function Applications() {
  const { state, basePath } = useCareer();
  return (
    <div>
      <PageHead title="Applications" lead="Track sample jobs through your own stages, with notes and a reminder date." />
      <ErrorBanner />
      <div className="mb-6">
        <Notice>Reminders show here when their date arrives. No email or notification is sent in this version. Notes are saved when you leave the field.</Notice>
      </div>
      {state.applications.length === 0 ? (
        <Empty title="Your pipeline is empty">
          Use &quot;Track in pipeline&quot; on{" "}
          <Link href={`${basePath}/jobs`} className="link">
            Sample jobs
          </Link>
          .
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {STAGES.map((s) => {
            const items = state.applications.filter((a) => a.stage === s);
            return (
              <section key={s} aria-labelledby={`st-${s}`}>
                <h2 id={`st-${s}`} className="label mb-2 flex justify-between">
                  {STAGE_LABEL[s]} <span className="num">{items.length}</span>
                </h2>
                {items.length ? (
                  <ul className="space-y-2">
                    {items.map((a) => (
                      <Card key={a.id} a={a} />
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-[6px] border border-dashed border-line p-3 text-xs text-muted">None</p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
