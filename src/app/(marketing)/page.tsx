import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero3D } from "@/components/site/Hero3D";
import { EnginePanel } from "@/components/site/EnginePanel";
import { EvidenceGraph } from "@/components/site/EvidenceGraph";
import { LiveAreas } from "@/components/site/LiveAreas";
import { ScoringTables } from "@/components/site/ScoringTables";

const DOES_NOT = [
  ["No scraping", "Nothing is collected from LinkedIn, GitHub or anywhere else. You add every record yourself."],
  ["No live job feeds yet", "The jobs page uses sample listings from invented companies, and says so."],
  ["Resume is pasted text", "There is no file upload and no PDF parsing in this version."],
  ["The assistant is rule-based", "NOVA answers from engine output with fixed rules. It is not a language model."],
  ["You cannot verify yourself", "Evidence you add is claimed. Only sample records are verified, and no control lets you change that."],
];

export default function Landing() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-12 md:px-8 lg:grid-cols-12 lg:pt-20">
          <div className="lg:col-span-5 lg:pt-6">
            <h1 className="h1">Your next career move, calculated from your evidence.</h1>
            <p className="mt-6 max-w-[46ch] text-lg text-muted">
              CareerOS turns the projects, jobs and certificates you add into skill levels, compares them with the role you want, and ranks the one action that closes the most gap per hour of effort.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn btn-primary">
                Create account
              </Link>
              <Link href="/demo" className="btn btn-secondary">
                Open the demo <ArrowRight aria-hidden size={15} />
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted">The live engine below runs in your browser on a sample profile.</p>
          </div>
          <div className="lg:col-span-7">
            <Hero3D />
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-labelledby="live-h">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="live-h" className="text-3xl font-semibold tracking-tight">
            Change one record. Watch everything follow.
          </h2>
          <div className="mt-8">
            <EnginePanel />
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-labelledby="how-h">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="how-h" className="text-3xl font-semibold tracking-tight">
                How the score works
              </h2>
            </div>
            <p className="prose-body text-muted lg:col-span-8">
              The engine is deterministic: the same evidence on the same date always gives the same numbers. These are the constants it uses, read from the code. Unmeasured areas are left out of the average rather than counted as zero, and the share that is measured is shown as coverage next to the score.
            </p>
          </div>
          <div className="mt-10">
            <ScoringTables />
          </div>
          <Link href="/how-scoring-works" className="link mt-6 inline-block text-sm">
            Worked example and the coverage rule
          </Link>
        </div>
      </section>

      <section className="border-b border-line" aria-labelledby="do-h">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="do-h" className="text-3xl font-semibold tracking-tight">
            What you can do
          </h2>
          <p className="prose-body mt-3 text-muted">These panels are live components computed from the sample profile, the same ones the app uses.</p>
          <div className="mt-10">
            <LiveAreas />
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-labelledby="graph-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="graph-h" className="text-3xl font-semibold tracking-tight">
              From proof to gaps
            </h2>
            <p className="mt-3 text-muted">Every level traces back to records you can open, and every gap traces to a level and a requirement.</p>
          </div>
          <div className="lg:col-span-8">
            <EvidenceGraph />
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-labelledby="not-h">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 id="not-h" className="text-3xl font-semibold tracking-tight">
            What CareerOS does not do
          </h2>
          <dl className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {DOES_NOT.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <dt className="font-medium">{t}</dt>
                <dd className="mt-1 text-sm text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="cta-h">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 py-16 md:px-8">
          <div>
            <h2 id="cta-h" className="text-3xl font-semibold tracking-tight">
              Start with one project.
            </h2>
            <p className="mt-2 text-muted">Add it, pick a target role, and the first gap and next action appear straight away.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-primary">
              Create account
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Open the demo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
