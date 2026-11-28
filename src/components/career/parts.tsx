"use client";

import { AlertTriangle, Info, X } from "lucide-react";
import { round, SUBSCORE_LABELS, SUBSCORE_WEIGHTS, SUBSCORE_IDS, type CareerModel, type CisResult } from "@/engine";
import { skillName } from "@/data/taxonomy";
import { Num } from "@/components/ui/Num";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "./CareerProvider";

export const fmt1 = (v: number | null | undefined) => (v === null || v === undefined ? "n/a" : round(v, 1).toFixed(1));
/** Skill levels, requirements and gaps are stored 0 to 100 and shown 0 to 10. */
export const lv10 = (v: number | null | undefined) => (v === null || v === undefined ? "n/a" : round(v / 10, 1).toFixed(1));
export const gap10 = (v: number) => round(v / 10, 1).toFixed(1);
export const fmt2 = (v: number | null | undefined) => (v === null || v === undefined ? "n/a" : round(v, 2).toFixed(2));

export function PageHead({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {lead && <p className="prose-body mt-2 text-muted">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

export function ErrorBanner() {
  const { error, clearError } = useCareer();
  if (!error) return null;
  return (
    <div role="alert" className="mb-6 flex items-start gap-3 rounded-[6px] border border-neg/50 bg-raised p-3 text-sm">
      <AlertTriangle aria-hidden size={16} className="mt-0.5 shrink-0 text-neg" />
      <p className="flex-1">{error}</p>
      <button type="button" className="btn btn-ghost btn-sm" onClick={clearError} aria-label="Dismiss error">
        <X aria-hidden size={14} />
      </button>
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm text-muted">
      <Info aria-hidden size={15} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function ChangeNotes({ notes, title = "What changed" }: { notes: string[]; title?: string }) {
  if (notes.length === 0) return null;
  return (
    <div className="mt-3 border-l-2 border-accent pl-3">
      <p className="label mb-1">{title}</p>
      <ul className="space-y-1 text-sm text-ink/90">
        {notes.map((n, i) => (
          <li key={i}>{n}</li>
        ))}
      </ul>
    </div>
  );
}

export function cisReceiptLines(cis: CisResult) {
  return SUBSCORE_IDS.map((id) => {
    const v = cis.subscores[id];
    return {
      label: `${SUBSCORE_LABELS[id]} x ${SUBSCORE_WEIGHTS[id].toFixed(2)}`,
      value: v === null ? "not measured" : `${fmt1(v)} -> ${round(v * SUBSCORE_WEIGHTS[id], 2).toFixed(2)}`,
      muted: v === null,
    };
  });
}

export function CisFigure({ model, size = "lg" }: { model: CareerModel; size?: "lg" | "md" }) {
  const { cis } = model;
  const big = size === "lg" ? "text-6xl md:text-7xl" : "text-5xl";
  return (
    <div>
      <p className="label">Career Intelligence Score</p>
      {cis.displayable ? (
        <p className={`${big} mt-1 font-semibold tracking-tight text-accent`}>
          <Num value={cis.value} />
          <span className="ml-2 align-baseline text-base font-normal text-muted">/ 1000</span>
        </p>
      ) : (
        <p className="mt-2 text-2xl font-semibold">Not enough evidence</p>
      )}
      <p className="mt-1 text-sm text-muted">
        Coverage <span className="num text-ink">{cis.confidence.toFixed(2)}</span> of 1.00 measured
        {!cis.displayable && cis.value !== null && <span>, needs 0.30 to show a score</span>}
      </p>
      <Receipt
        formula={"CIS = round(10 x sum(weight x subscore) / sum(weight))\nover measured subscores only; unmeasured areas are skipped, never zero."}
        lines={[
          ...cisReceiptLines(cis),
          { label: "Sum of measured weights (coverage)", value: cis.confidence.toFixed(2) },
          { label: "Unrounded score", value: cis.raw === null ? "n/a" : cis.raw.toFixed(2) },
        ]}
        notes={["Adding weak evidence to an unmeasured area can lower the score, because that area joins the average. Coverage rises at the same time."]}
      />
    </div>
  );
}

export function SkillLabel({ id }: { id: string }) {
  return <span>{skillName(id)}</span>;
}

export function EstimateTag() {
  return <span className="tag border-accent/50 text-accent">ESTIMATE</span>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-[6px] border border-dashed border-line p-6">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}
