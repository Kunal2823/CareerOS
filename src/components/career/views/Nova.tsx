"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Send } from "lucide-react";
import { answer, SUGGESTIONS, type NovaAnswer } from "@/lib/career/nova";
import { useCareer } from "../CareerProvider";
import { Notice, PageHead } from "../parts";

interface Turn {
  q: string;
  a: NovaAnswer;
}

export function Nova() {
  const { state, model, now, basePath } = useCareer();
  const params = useSearchParams();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [q, setQ] = useState("");
  const asked = useRef<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const ask = (text: string) => {
    const clean = text.trim().slice(0, 300);
    if (!clean) return;
    setTurns((t) => [...t, { q: clean, a: answer(clean, state, now, model) }]);
    setQ("");
  };

  useEffect(() => {
    const initial = params.get("q");
    if (initial && asked.current !== initial) {
      asked.current = initial;
      setTurns((t) => [...t, { q: initial.slice(0, 300), a: answer(initial, state, now, model) }]);
    }
  }, [params, state, now, model]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length]);

  return (
    <div>
      <PageHead title="NOVA" lead="Rule-based assistant. It answers from your computed numbers with fixed rules, invents nothing, and never changes your data.">
        <span className="tag">RULE-BASED, NOT AN AI MODEL</span>
      </PageHead>
      <div className="mb-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="btn btn-secondary btn-sm" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>

      <div role="log" aria-live="polite" aria-label="Conversation with NOVA" className="space-y-4">
        {turns.length === 0 && <Notice>Pick a question above or type your own. Answers quote the same engine output shown on the other pages.</Notice>}
        {turns.map((t, i) => (
          <div key={i} className="space-y-2">
            <p className="ml-auto w-fit max-w-[80%] rounded-[6px] bg-raised px-3 py-2 text-sm">{t.q}</p>
            <div className="max-w-[90%] rounded-[6px] border border-line bg-surface px-4 py-3 text-sm">
              <p className="label mb-1">NOVA, intent: {t.a.intent}</p>
              {t.a.lines.map((l, j) => (
                <p key={j} className="mt-1">
                  {l}
                </p>
              ))}
              {t.a.link && (
                <Link href={`${basePath}/${t.a.link.slug}`} className="link mt-2 inline-flex items-center gap-1">
                  {t.a.link.label} <ArrowRight aria-hidden size={13} />
                </Link>
              )}
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <form
        className="sticky bottom-20 mt-6 flex gap-2 bg-bg py-2 md:bottom-4"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <label className="sr-only" htmlFor="nova-q">
          Ask NOVA
        </label>
        <input id="nova-q" className="field" maxLength={300} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your score, gaps, next action, jobs" autoComplete="off" />
        <button type="submit" className="btn btn-primary" disabled={!q.trim()}>
          <Send aria-hidden size={15} /> Ask
        </button>
      </form>
    </div>
  );
}
