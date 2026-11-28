import type { Metadata } from "next";
import Link from "next/link";
import { combineSubscores, explainChange } from "@/engine";
import { ScoringTables } from "@/components/site/ScoringTables";

export const metadata: Metadata = { title: "How scoring works" };

export default function HowScoringWorks() {
  const before = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50 });
  const after = combineSubscores({ dsa: 80, technicalDepth: 60, profileStrength: 50, projectProof: 10 });
  const notes = explainChange(before, after);
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 md:px-8">
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">How scoring works</h1>
      <p className="prose-body mt-4 text-lg text-muted">
        Scores are computed estimates from the records you add. They are not hiring decisions. Name, location, school and other personal attributes are never inputs.
      </p>

      <div className="mt-12">
        <ScoringTables />
      </div>

      <section className="mt-16 grid gap-8 lg:grid-cols-12" aria-labelledby="ex-h">
        <div className="lg:col-span-4">
          <h2 id="ex-h" className="text-2xl font-semibold tracking-tight">
            Worked example
          </h2>
        </div>
        <div className="prose-body space-y-4 lg:col-span-8">
          <p>You add a claimed Java project, strength 0.60, dated today, and finish an in-app action that adds an inferred Java record at 0.50.</p>
          <div className="rounded-[6px] border border-line bg-surface p-4 font-mono text-[13px] leading-relaxed">
            <p>c1 = 0.60 x 0.35 x 1.00 = 0.210</p>
            <p>c2 = 0.50 x 0.60 x 1.00 = 0.300</p>
            <p>level = 100 x (1 - 0.790 x 0.700) = 44.7</p>
            <p className="text-muted">confidence = min(1, (0.35 + 0.60) / 2) = 0.48</p>
          </div>
          <p>Against a requirement of 70 at importance 0.8, the gap is (70 - 44.7) x 0.8 = 20.24.</p>
        </div>
      </section>

      <section className="mt-16 grid gap-8 lg:grid-cols-12" aria-labelledby="cov-h">
        <div className="lg:col-span-4">
          <h2 id="cov-h" className="text-2xl font-semibold tracking-tight">
            The coverage rule
          </h2>
        </div>
        <div className="prose-body space-y-4 lg:col-span-8">
          <p>
            The score averages only the areas that have evidence. If an unmeasured area gets its first, weak record, it joins the average and can pull the score down, while coverage goes up. CareerOS always shows both, with a note explaining the move.
          </p>
          <div className="rounded-[6px] border border-line bg-surface p-4 text-sm">
            <p className="num">
              Before: {before.value}, coverage {before.confidence.toFixed(2)}. After: {after.value}, coverage {after.confidence.toFixed(2)}.
            </p>
            <ul className="mt-2 space-y-1 text-muted">
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
          <p>
            Below a coverage of 0.30 no score is shown at all, only &quot;Not enough evidence&quot;. You can run all 20 reference checks for these formulas in the{" "}
            <Link href="/demo/checks" className="link">
              demo
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
