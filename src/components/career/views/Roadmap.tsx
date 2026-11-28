"use client";

import Link from "next/link";
import { useMemo } from "react";
import { skillName } from "@/data/taxonomy";
import { planRoadmap } from "@/lib/career/plan";
import { useCareer } from "../CareerProvider";
import { Empty, EstimateTag, Notice, PageHead } from "../parts";

export function Roadmap() {
  const { state, now, basePath } = useCareer();
  const plan = useMemo(() => planRoadmap(state, now, 6), [state, now]);
  const thisWeek = plan.steps.filter((s) => s.week === 1);
  const weeks = [...new Set(plan.steps.map((s) => s.week))];

  return (
    <div>
      <PageHead title="Roadmap" lead="Six weeks of catalog actions, each chosen as the best next action after assuming the previous ones are done.">
        <EstimateTag />
      </PageHead>
      {!plan.weekly ? (
        <Empty title="Weekly hours not set">
          Set them on the{" "}
          <Link href={`${basePath}/profile`} className="link">
            Profile
          </Link>{" "}
          page to plan your weeks.
        </Empty>
      ) : plan.steps.length === 0 ? (
        <Empty title="Nothing to plan">Every eligible action is done or blocked by a prerequisite.</Empty>
      ) : (
        <>
          <section aria-labelledby="wk-h" className="mb-10 rounded-[6px] border border-line bg-surface p-5">
            <h2 id="wk-h" className="label">
              This week, {plan.weekly} h available
            </h2>
            <ol className="mt-3 space-y-2">
              {thisWeek.map((s, i) => (
                <li key={s.action.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <span className="num mr-2 text-muted">{i + 1}.</span>
                    {s.action.title}
                  </span>
                  <span className="num text-sm text-muted">
                    {s.action.effortHours} h{s.startHour + s.action.effortHours > plan.weekly ? ", continues next week" : ""}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <div className="relative overflow-x-auto rounded-[6px] border border-line">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Planned actions by week with estimated score after each</caption>
              <thead className="bg-raised text-left">
                <tr>
                  <th className="label px-3 py-2 font-normal">Week</th>
                  <th className="label px-3 py-2 font-normal">Action</th>
                  <th className="label px-3 py-2 font-normal">Skill</th>
                  <th className="label px-3 py-2 text-right font-normal">Hours</th>
                  <th className="label px-3 py-2 text-right font-normal">Change</th>
                  <th className="label px-3 py-2 text-right font-normal">Score after</th>
                </tr>
              </thead>
              <tbody>
                {weeks.map((w) =>
                  plan.steps
                    .filter((s) => s.week === w)
                    .map((s, i) => (
                      <tr key={s.action.id} className="border-t border-line">
                        <td className="num px-3 py-2 text-muted">{i === 0 ? w : ""}</td>
                        <td className="px-3 py-2">{s.action.title}</td>
                        <td className="px-3 py-2 text-muted">{skillName(s.action.skillId)}</td>
                        <td className="num px-3 py-2 text-right">{s.action.effortHours}</td>
                        <td className={`num px-3 py-2 text-right ${s.delta >= 0 ? "text-pos" : "text-neg"}`}>
                          {s.delta >= 0 ? "+" : ""}
                          {s.delta.toFixed(2)}
                        </td>
                        <td className="num px-3 py-2 text-right">{s.cisAfter ?? "n/a"}</td>
                      </tr>
                    )),
                )}
              </tbody>
            </table>
          </div>
          <p className="num mt-3 text-sm text-muted">
            Estimated score {plan.cisStart ?? "n/a"} now, {plan.cisEnd ?? "n/a"} if every step is done.
          </p>
          <div className="mt-4">
            <Notice>Each step assumes the action adds one inferred record dated today. Real results depend on what you actually produce. Nothing here is saved until you mark an action done on the Next action page.</Notice>
          </div>
        </>
      )}
    </div>
  );
}
