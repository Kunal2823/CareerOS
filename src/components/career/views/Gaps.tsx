"use client";

import { useMemo } from "react";
import { computeModel, round } from "@/engine";
import { ROLES, skillName } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { Bar } from "@/components/ui/charts";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { Empty, ErrorBanner, fmt1, gap10, lv10, PageHead } from "../parts";

export function Gaps() {
  const { state, model, now, dispatch, pending } = useCareer();
  const comparison = useMemo(
    () =>
      ROLES.map((r) => {
        const m = computeModel({ ...engineInput(state, now), profile: { ...engineInput(state, now).profile, targetRoleId: r.id } });
        return { role: r, cis: m.cis, total: m.gaps.reduce((s, g) => s + g.gap, 0), alignment: m.subscores.careerAlignment.value };
      }),
    [state, now],
  );

  return (
    <div>
      <PageHead title="Role and gaps" lead="Your levels against what the target role requires. A gap is weighted by how much the skill matters for the role." />
      <ErrorBanner />
      <fieldset className="mb-8">
        <legend className="label mb-2">Target role</legend>
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => {
            const active = state.profile.targetRoleId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                aria-pressed={active}
                disabled={pending}
                onClick={() => dispatch({ kind: "setProfile", data: { targetRoleId: r.id } })}
                className={`btn ${active ? "btn-primary" : "btn-secondary"}`}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      {!model.role ? (
        <Empty title="No target role yet">Choose one above. Gaps, alignment and the next action all depend on it.</Empty>
      ) : (
        <>
          <p className="prose-body mb-4 text-sm text-muted">{model.role.summary}</p>
          <div className="relative overflow-x-auto rounded-[6px] border border-line">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Gaps for {model.role.name}, largest first</caption>
              <thead className="bg-raised text-left">
                <tr>
                  <th className="label px-3 py-2 font-normal">Skill</th>
                  <th className="label px-3 py-2 text-right font-normal">Level</th>
                  <th className="label px-3 py-2 text-right font-normal">Required</th>
                  <th className="label px-3 py-2 text-right font-normal">Importance</th>
                  <th className="label w-1/4 px-3 py-2 font-normal">
                    <span className="sr-only">Bar, marker shows the requirement</span>
                  </th>
                  <th className="label px-3 py-2 text-right font-normal">Gap</th>
                </tr>
              </thead>
              <tbody>
                {model.gaps.map((g) => (
                  <tr key={g.skillId} className="border-t border-line">
                    <td className="px-3 py-2">
                      {skillName(g.skillId)}
                      {g.noEvidence && <span className="tag ml-2">no evidence</span>}
                      {g.stale && <span className="tag ml-2">stale</span>}
                    </td>
                    <td className="num px-3 py-2 text-right">{g.noEvidence ? <span className="text-muted">unknown</span> : lv10(g.level)}</td>
                    <td className="num px-3 py-2 text-right">{lv10(g.required)}</td>
                    <td className="num px-3 py-2 text-right">{g.importance.toFixed(1)}</td>
                    <td className="px-3 py-3">
                      <Bar value={g.level ?? 0} target={g.required} label={`${skillName(g.skillId)} ${lv10(g.level ?? 0)} against ${lv10(g.required)}`} />
                    </td>
                    <td className={`num px-3 py-2 text-right ${g.gap > 0 ? "text-accent" : "text-pos"}`}>{gap10(g.gap)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Receipt
            formula={"gap = max(0, required - level) x importance\nA skill with no evidence counts as level 0 here and is flagged, it is not scored as 0 anywhere else."}
            lines={[
              { label: "Role skills", value: String(model.gaps.length) },
              { label: "With evidence", value: String(model.gaps.filter((g) => !g.noEvidence).length) },
              { label: "Unknown", value: String(model.gaps.filter((g) => g.noEvidence).length) },
              { label: "Total weighted gap", value: gap10(model.gaps.reduce((s, g) => s + g.gap, 0)) },
            ]}
          />
        </>
      )}

      <section className="mt-10" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="label mb-3">
          Role comparison, same evidence
        </h2>
        <div className="relative overflow-x-auto rounded-[6px] border border-line">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-raised text-left">
              <tr>
                <th className="label px-3 py-2 font-normal">Role</th>
                <th className="label px-3 py-2 text-right font-normal">Score</th>
                <th className="label px-3 py-2 text-right font-normal">Alignment</th>
                <th className="label px-3 py-2 text-right font-normal">Total gap</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((c) => (
                <tr key={c.role.id} className="border-t border-line">
                  <td className="px-3 py-2">{c.role.name}</td>
                  <td className="num px-3 py-2 text-right">{c.cis.displayable ? c.cis.value : "n/a"}</td>
                  <td className="num px-3 py-2 text-right">{fmt1(c.alignment)}</td>
                  <td className="num px-3 py-2 text-right">{round(c.total, 2).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
