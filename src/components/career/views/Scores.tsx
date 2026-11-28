"use client";

import { SUBSCORE_IDS, interviewReadiness } from "@/engine";
import { Radar } from "@/components/ui/charts";
import { Receipt } from "@/components/ui/Receipt";
import { useCareer } from "../CareerProvider";
import { CisFigure, fmt1, fmt2, PageHead } from "../parts";

const FORMULAS: Record<string, string> = {
  technicalDepth: "sum(importance x level) / sum(importance), role skills with evidence, DSA excluded",
  projectProof: "100 x (1 - product(1 - c)) over active project records",
  dsa: "level of the DSA skill",
  industryReadiness: "100 x (1 - product(1 - c)) over work, internship and certification records",
  communication: "100 x (1 - product(1 - c)) over communication records",
  profileStrength: "100 x filled fields / 8",
  careerAlignment: "100 x sum(importance x min(level, required)) / sum(importance x required); needs 3 role skills with evidence",
};

export function Scores() {
  const { model } = useCareer();
  const ir = interviewReadiness(model);
  return (
    <div>
      <PageHead title="Score breakdown" lead="Each subscore with what drives it, what is missing, and how confident the engine is in it." />
      <div className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line lg:grid-cols-12">
        <div className="bg-surface p-6 lg:col-span-5">
          <CisFigure model={model} size="md" />
        </div>
        <div className="flex items-center justify-center bg-surface p-6 lg:col-span-7">
          <Radar
            label={`Radar of seven subscores. ${SUBSCORE_IDS.map((id) => `${model.subscores[id].label} ${fmt1(model.subscores[id].value)}`).join(", ")}. The table below has the same values.`}
            axes={SUBSCORE_IDS.map((id) => ({ label: model.subscores[id].label.split(" ")[0]!, value: model.subscores[id].value }))}
          />
        </div>
      </div>

      <div className="relative mt-8 overflow-x-auto rounded-[6px] border border-line">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Seven subscores with weight, value, confidence, drivers and missing inputs</caption>
          <thead className="bg-raised text-left">
            <tr>
              <th className="label px-3 py-2 font-normal">Subscore</th>
              <th className="label px-3 py-2 text-right font-normal">Weight</th>
              <th className="label px-3 py-2 text-right font-normal">Value</th>
              <th className="label px-3 py-2 text-right font-normal">Confidence</th>
              <th className="label px-3 py-2 font-normal">Drivers and gaps</th>
            </tr>
          </thead>
          <tbody>
            {SUBSCORE_IDS.map((id) => {
              const s = model.subscores[id];
              return (
                <tr key={id} className="border-t border-line align-top">
                  <td className="px-3 py-3 font-medium">{s.label}</td>
                  <td className="num px-3 py-3 text-right">{s.weight.toFixed(2)}</td>
                  <td className="num px-3 py-3 text-right">{s.value === null ? <span className="text-muted">not measured</span> : fmt1(s.value)}</td>
                  <td className="num px-3 py-3 text-right">{fmt2(s.confidence)}</td>
                  <td className="px-3 py-3">
                    {s.drivers.length > 0 && (
                      <ul className="space-y-0.5 text-ink/90">
                        {s.drivers.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    )}
                    {s.missingInputs.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-muted">
                        {s.missingInputs.slice(0, 4).map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                        {s.missingInputs.length > 4 && <li>and {s.missingInputs.length - 4} more</li>}
                      </ul>
                    )}
                    <Receipt summary="Formula" formula={FORMULAS[id]} lines={[{ label: "Result", value: fmt1(s.value) }]} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-12" aria-labelledby="ir-h">
        <div className="lg:col-span-4">
          <h2 id="ir-h" className="font-semibold">
            Interview readiness
          </h2>
          <p className="mt-1 text-sm text-muted">{ir.explanation}</p>
        </div>
        <div className="lg:col-span-8">
          <p className="num text-3xl font-semibold">
            {fmt1(ir.value)} <span className="text-base font-normal text-muted">/ 100, confidence {fmt2(ir.confidence)}</span>
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {ir.factors.map((f) => (
              <li key={f.label} className="flex justify-between gap-3 border-b border-line/60 py-1">
                <span>
                  {f.label} <span className="text-muted">({f.note})</span>
                </span>
                <span className="num">{fmt1(f.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
