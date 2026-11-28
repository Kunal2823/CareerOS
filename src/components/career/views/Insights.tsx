"use client";

import { momentum } from "@/engine";
import { Sparkline } from "@/components/ui/charts";
import { useCareer } from "../CareerProvider";
import { Empty, PageHead } from "../parts";

export function Insights() {
  const { state, model } = useCareer();
  const mo = momentum(state.snapshots);
  const byMonth = new Map<string, number>();
  for (const e of state.evidence.filter((x) => !x.isTombstone)) byMonth.set(e.occurredAt.slice(0, 7), (byMonth.get(e.occurredAt.slice(0, 7)) ?? 0) + 1);
  const months = [...byMonth.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-12);
  const maxMonth = Math.max(1, ...months.map(([, n]) => n));
  const mix = (["verified", "inferred", "claimed"] as const).map((v) => [v, model.active.filter((e) => e.verification === v).length] as const);

  return (
    <div>
      <PageHead title="Insights" lead="Trends from your saved score snapshots and the dates on your evidence. Nothing here is projected." />
      <section aria-labelledby="tr-h" className="mb-10">
        <h2 id="tr-h" className="label mb-3">
          Score over time
        </h2>
        {!mo.hasTrend ? (
          <Empty title="No trend yet">A snapshot is saved each time you complete an action. A trend needs at least two.</Empty>
        ) : (
          <div className="grid gap-6 rounded-[6px] border border-line bg-surface p-5 md:grid-cols-[auto_1fr] md:items-center">
            <div>
              <Sparkline width={260} height={64} points={mo.points.map((p) => p.cis)} label={`Score trend from ${mo.first!.cis} to ${mo.last!.cis}; the table lists every snapshot.`} />
              <p className="num mt-2 text-sm">
                <span className={mo.change! >= 0 ? "text-pos" : "text-neg"}>
                  {mo.change! >= 0 ? "+" : ""}
                  {mo.change}
                </span>{" "}
                <span className="text-muted">
                  from {mo.first!.at} to {mo.last!.at}
                </span>
              </p>
            </div>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[360px] text-sm">
                <thead className="text-left">
                  <tr>
                    <th className="label py-1 font-normal">Date</th>
                    <th className="label py-1 text-right font-normal">Score</th>
                    <th className="label py-1 text-right font-normal">Change</th>
                    <th className="label py-1 text-right font-normal">Engine</th>
                  </tr>
                </thead>
                <tbody>
                  {mo.points.map((p, i) => {
                    const d = i === 0 ? null : p.cis - mo.points[i - 1]!.cis;
                    return (
                      <tr key={`${p.at}-${i}`} className="border-t border-line/60">
                        <td className="num py-1">{p.at}</td>
                        <td className="num py-1 text-right">{p.cis}</td>
                        <td className={`num py-1 text-right ${d === null ? "text-muted" : d >= 0 ? "text-pos" : "text-neg"}`}>{d === null ? "" : `${d >= 0 ? "+" : ""}${d}`}</td>
                        <td className="num py-1 text-right text-muted">{p.engineVersion}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="ac-h">
          <h2 id="ac-h" className="label mb-3">
            Evidence by month, last 12 with activity
          </h2>
          {months.length === 0 ? (
            <Empty title="No evidence yet" />
          ) : (
            <ul className="space-y-1.5 text-sm">
              {months.map(([mth, n]) => (
                <li key={mth} className="grid grid-cols-[70px_1fr_24px] items-center gap-3">
                  <span className="num text-muted">{mth}</span>
                  <span aria-hidden className="h-2 bg-ink/60" style={{ width: `${(100 * n) / maxMonth}%` }} />
                  <span className="num text-right">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="mx-h">
          <h2 id="mx-h" className="label mb-3">
            Active evidence by verification
          </h2>
          <table className="w-full text-sm">
            <tbody>
              {mix.map(([v, n]) => (
                <tr key={v} className="border-b border-line/60">
                  <td className="py-1.5">{v}</td>
                  <td className="num py-1.5 text-right">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">Inactive records (superseded, removed, duplicate or future-dated): {model.dropped.length}.</p>
        </section>
      </div>
    </div>
  );
}
