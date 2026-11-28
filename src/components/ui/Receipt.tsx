import { ChevronRight } from "lucide-react";

export interface ReceiptLine {
  label: string;
  value: string;
  muted?: boolean;
}

/** The calculation receipt: formula, inputs and dropped records for any number. */
export function Receipt({
  summary = "How this was calculated",
  formula,
  lines,
  notes,
  defaultOpen = false,
}: {
  summary?: string;
  formula?: string;
  lines: ReceiptLine[];
  notes?: string[];
  defaultOpen?: boolean;
}) {
  return (
    <details className="group mt-2 text-sm" open={defaultOpen}>
      <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-[6px] text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden size={14} className="transition-transform group-open:rotate-90" />
        {summary}
      </summary>
      <div className="mt-2 rounded-[6px] border border-line bg-bg p-3 font-mono text-[12.5px] leading-relaxed">
        {formula && <p className="mb-2 whitespace-pre-wrap text-accent">{formula}</p>}
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5">
          {lines.map((l, i) => (
            <div key={i} className="contents">
              <dt className={l.muted ? "text-muted" : "text-ink/90"}>{l.label}</dt>
              <dd className={`num text-right ${l.muted ? "text-muted" : ""}`}>{l.value}</dd>
            </div>
          ))}
        </dl>
        {notes && notes.length > 0 && (
          <ul className="mt-2 space-y-1 border-t border-line pt-2 text-muted">
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
