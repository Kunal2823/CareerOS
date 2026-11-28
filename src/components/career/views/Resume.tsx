"use client";

import { useState } from "react";
import { resumeSignal } from "@/engine";
import { SKILLS } from "@/data/taxonomy";
import { useCareer } from "../CareerProvider";
import { ErrorBanner, fmt1, fmt2, Notice, PageHead } from "../parts";

export function Resume() {
  const { state, model, dispatch, pending } = useCareer();
  const [text, setText] = useState(state.profile.resumeText ?? "");
  const [open, setOpen] = useState<string | null>(null);
  const sig = resumeSignal(text, SKILLS, model);
  const dirty = text.trim() !== (state.profile.resumeText ?? "").trim();

  return (
    <div>
      <PageHead title="Resume" lead="Paste your resume as plain text. The signal updates as you type; saving keeps a version." />
      <ErrorBanner />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <label className="block">
            <span className="label">Resume text</span>
            <textarea className="field mt-1 min-h-[420px] font-mono text-[13px] leading-relaxed" value={text} maxLength={20000} onChange={(e) => setText(e.target.value)} spellCheck={false} />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" disabled={pending || !dirty} onClick={() => dispatch({ kind: "saveResume", text })}>
              Save version
            </button>
            <span className="num text-xs text-muted">{text.length} / 20000 characters</span>
          </div>
          <div className="mt-4">
            <Notice>File upload and PDF parsing are not available in this version. Paste text only. The text is stored and shown as plain text, never as HTML.</Notice>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <p className="label">Resume signal</p>
          <p className="num mt-1 text-4xl font-semibold">{fmt1(sig.value)}</p>
          <p className="num text-xs text-muted">confidence {fmt2(sig.confidence)}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {sig.factors.map((f) => (
              <li key={f.label} className="border-b border-line/60 pb-2">
                <div className="flex justify-between gap-2">
                  <span>{f.label}</span>
                  <span className="num">
                    {fmt1(f.value)} / {f.max}
                  </span>
                </div>
                <p className="text-xs text-muted">{f.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">{sig.explanation}</p>

          <p className="label mt-8">Saved versions ({state.resumeVersions.length})</p>
          {state.resumeVersions.length === 0 ? (
            <p className="mt-2 text-sm text-muted">None yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line rounded-[6px] border border-line">
              {[...state.resumeVersions].reverse().map((v, i) => (
                <li key={v.id} className="p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num">
                      {v.createdAt}
                      {i === 0 && <span className="tag ml-2">latest</span>}
                    </span>
                    <div className="flex gap-1">
                      <button type="button" className="btn btn-ghost btn-sm" aria-expanded={open === v.id} onClick={() => setOpen(open === v.id ? null : v.id)}>
                        {open === v.id ? "Hide" : "View"}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(v.text)}>
                        Load
                      </button>
                    </div>
                  </div>
                  {open === v.id && <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-[6px] bg-bg p-2 font-mono text-xs text-muted">{v.text}</pre>}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
