import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEMO_NOW, rankActions } from "@/engine";
import { seedState } from "@/data/seed";
import { ACTIONS } from "@/data/taxonomy";
import { engineInput, modelOf } from "@/lib/career/reducer";
import { EvidenceGraph } from "@/components/site/EvidenceGraph";
import { HeroShowcase } from "@/components/site/HeroShowcase";

/*
 * Public landing page. The hero and the plan below it run the real engine on the sample profile.
 * Motion is limited to what docs/BUILD_PROMPT.md allows: short colour changes and a number tween.
 */

const SCATTERED = ["A project on GitHub", "A course certificate", "A hackathon demo", "An internship", "A contest result"];

const STEPS = [
  ["Add what you have done", "Projects, internships, courses, certificates and contests. One line each is enough to start."],
  ["See where you fall short", "Your proof becomes skill levels, lined up against the role you want, biggest gap first."],
  ["Do the next best thing", "One action, how long it takes, and roughly how much it moves your readiness."],
] as const;

const ASK = ["What should I do next?", "What are my biggest gaps?", "Compare roles", "Plan my week"];

const DOES_NOT = [
  ["No scraping", "Nothing is collected from LinkedIn, GitHub or anywhere else. You add every record yourself."],
  ["No live job feeds yet", "The jobs page uses sample listings from invented companies, and says so."],
  ["Resume is pasted text", "There is no file upload and no PDF parsing in this version."],
  ["The assistant is rule-based", "NOVA answers from your results with fixed rules. It is not a language model."],
  ["You cannot verify yourself", "Proof you add is claimed. Only sample records are verified, and no control lets you change that."],
] as const;

export default function Landing() {
  const state = seedState();
  const model = modelOf(state, DEMO_NOW);
  const plan = rankActions(engineInput(state, DEMO_NOW), model, ACTIONS).ranked.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 md:px-8 lg:grid-cols-12 lg:pt-24">
          <div className="lg:col-span-5">
            <h1 className="h1">Build the skills. Prove the work. Close the gap.</h1>
            <p className="mt-6 max-w-[44ch] text-lg text-muted">
              Know where you stand, what you are missing and what to work on next. CareerOS turns your projects, skills and experience into a clear path towards your dream role.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn btn-primary">
                Get started <ArrowRight aria-hidden size={15} />
              </Link>
              <Link href="/demo" className="btn btn-secondary">
                Explore the demo
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted">The demo needs no sign up. Everything you change stays in your browser tab.</p>
          </div>
          <div className="lg:col-span-7">
            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="border-b border-line" aria-labelledby="problem-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="problem-h" className="text-3xl font-semibold tracking-tight md:text-5xl">
              You have skills. But are they enough for your dream role?
            </h2>
            <p className="mt-5 max-w-[48ch] text-muted">
              Your work is spread across folders, profiles and certificates, and nobody tells you which of it matters for the job you want. So it is hard to know what to learn next.
            </p>
          </div>
          <div className="lg:col-span-6">
            <p className="text-sm text-muted">Today it looks like this</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {SCATTERED.map((s) => (
                <li key={s} className="tag">
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-line pt-5">
              <p className="text-sm text-muted">With CareerOS</p>
              <p className="mt-2 text-lg font-medium">One list of proof, compared with one target role, ending in one next step.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-line" aria-labelledby="how-h">
        <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
          <h2 id="how-h" className="text-3xl font-semibold tracking-tight md:text-4xl">
            How it works
          </h2>
          <ol className="mt-10">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="grid gap-2 border-t border-line py-6 md:grid-cols-12 md:gap-6">
                <p className="num text-sm text-accent md:col-span-1">0{i + 1}</p>
                <p className="text-xl font-semibold tracking-tight md:col-span-5">{title}</p>
                <p className="text-muted md:col-span-6">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Skills become proof */}
      <section className="border-b border-line" aria-labelledby="graph-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="graph-h" className="text-3xl font-semibold tracking-tight md:text-4xl">
              Skills become proof
            </h2>
            <p className="mt-4 text-muted">Every skill level traces back to the records behind it, and every gap traces to a level and what the role needs. Focus a node to see its connections.</p>
          </div>
          <div className="lg:col-span-8">
            <EvidenceGraph />
          </div>
        </div>
      </section>

      {/* A plan */}
      <section className="border-b border-line" aria-labelledby="plan-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="plan-h" className="text-3xl font-semibold tracking-tight md:text-4xl">
              A plan built from your gaps
            </h2>
            <p className="mt-4 text-muted">The sample profile&apos;s top three actions, in order. Hours and points are estimates, and the order is recomputed each time your proof changes.</p>
          </div>
          <ol className="lg:col-span-7">
            {plan.map((a, i) => (
              <li key={a.action.id} className="grid gap-1 border-t border-line py-5 sm:grid-cols-12 sm:gap-4">
                <p className="num text-sm text-accent sm:col-span-1">{i + 1}</p>
                <div className="sm:col-span-8">
                  <p className="font-medium">{a.action.title}</p>
                  <p className="mt-1 text-sm text-muted">{a.action.description}</p>
                </div>
                <p className="text-sm text-muted sm:col-span-3 sm:text-right">
                  {a.action.effortHours} {a.action.effortHours === 1 ? "hour" : "hours"}
                  <br />
                  About +{Math.round(a.delta)} points
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* NOVA */}
      <section className="border-b border-line" aria-labelledby="nova-h">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="nova-h" className="text-3xl font-semibold tracking-tight md:text-4xl">
              Meet NOVA
            </h2>
            <p className="mt-4 text-muted">
              Ask about your score, your gaps or your week. NOVA answers from your own results using fixed rules, so it only says what your proof supports. It is not a language model.
            </p>
            <Link href="/demo/nova" className="link mt-5 inline-block text-sm">
              Ask NOVA in the demo
            </Link>
          </div>
          <ul className="lg:col-span-7">
            {ASK.map((q) => (
              <li key={q} className="border-t border-line py-4 text-lg">
                {q}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What it does not do */}
      <section className="border-b border-line" aria-labelledby="not-h">
        <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
          <h2 id="not-h" className="text-3xl font-semibold tracking-tight md:text-4xl">
            What CareerOS does not do
          </h2>
          <p className="mt-3 max-w-[60ch] text-muted">A score is only useful if you can check it. Every figure has a Why that shows how it was worked out, and these are the limits.</p>
          <dl className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {DOES_NOT.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <dt className="font-medium">{t}</dt>
                <dd className="mt-1 text-sm text-muted">{d}</dd>
              </div>
            ))}
          </dl>
          <Link href="/how-scoring-works" className="link mt-6 inline-block text-sm">
            How the score works, with the formulas and a worked example
          </Link>
        </div>
      </section>

      {/* Final call to action */}
      <section aria-labelledby="cta-h">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 py-20 md:px-8">
          <div>
            <h2 id="cta-h" className="text-3xl font-semibold tracking-tight md:text-5xl">
              Your next career move starts here.
            </h2>
            <p className="mt-3 text-muted">Add one project, pick a target role, and your first gap and next step appear straight away.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-primary">
              Build your career with CareerOS
            </Link>
            <Link href="/demo" className="btn btn-secondary">
              Explore the demo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
