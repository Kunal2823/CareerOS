import {
  CONTRIBUTION_CAP,
  DECAY_FLOOR,
  DECAY_HALF_LIFE_DAYS,
  DISPLAY_MIN_CONFIDENCE,
  ENGINE_VERSION,
  STALE_AFTER_DAYS,
  SUBSCORE_IDS,
  SUBSCORE_LABELS,
  SUBSCORE_WEIGHTS,
  VERIFICATION_WEIGHT,
} from "@/engine";

const DEFINITIONS: Record<string, string> = {
  technicalDepth: "Importance-weighted mean level over the target role's skills that have evidence, excluding DSA",
  projectProof: "Combined strength of active project evidence",
  dsa: "Level of the DSA skill",
  industryReadiness: "Combined strength of work, internship and certification evidence",
  communication: "Combined strength of communication evidence",
  profileStrength: "Share of 8 profile fields filled in",
  careerAlignment: "How much of the role's weighted requirement your levels cover; needs 3 role skills with evidence",
};

/** The real constants, imported from the engine, never retyped. */
export function ScoringTables() {
  return (
    <div className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line lg:grid-cols-12">
      <div className="bg-surface p-5 lg:col-span-4">
        <p className="label">Verification weight</p>
        <table className="mt-3 w-full text-sm">
          <tbody>
            {Object.entries(VERIFICATION_WEIGHT).map(([k, v]) => (
              <tr key={k} className="border-b border-line/60 last:border-0">
                <td className="py-1.5">{k}</td>
                <td className="num py-1.5 text-right">{v.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="label mt-6">Time</p>
        <table className="mt-3 w-full text-sm">
          <tbody>
            <tr className="border-b border-line/60">
              <td className="py-1.5">Decay half-life</td>
              <td className="num py-1.5 text-right">{DECAY_HALF_LIFE_DAYS} days</td>
            </tr>
            <tr className="border-b border-line/60">
              <td className="py-1.5">Decay floor</td>
              <td className="num py-1.5 text-right">{DECAY_FLOOR.toFixed(2)}</td>
            </tr>
            <tr className="border-b border-line/60">
              <td className="py-1.5">Max contribution per record</td>
              <td className="num py-1.5 text-right">{CONTRIBUTION_CAP.toFixed(2)}</td>
            </tr>
            <tr>
              <td className="py-1.5">Stale after</td>
              <td className="num py-1.5 text-right">{STALE_AFTER_DAYS} days</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="bg-surface p-5 lg:col-span-8">
        <p className="label">Seven subscores, engine {ENGINE_VERSION}</p>
        <div className="relative overflow-x-auto">
          <table className="mt-3 w-full min-w-[480px] text-sm">
            <thead className="text-left">
              <tr>
                <th className="label py-1.5 font-normal">Subscore</th>
                <th className="label py-1.5 text-right font-normal">Weight</th>
                <th className="label py-1.5 pl-4 font-normal">Definition</th>
              </tr>
            </thead>
            <tbody>
              {SUBSCORE_IDS.map((id) => (
                <tr key={id} className="border-t border-line/60 align-top">
                  <td className="py-1.5 pr-2">{SUBSCORE_LABELS[id]}</td>
                  <td className="num py-1.5 text-right">{SUBSCORE_WEIGHTS[id].toFixed(2)}</td>
                  <td className="py-1.5 pl-4 text-muted">{DEFINITIONS[id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 space-y-1 rounded-[6px] border border-line bg-bg p-3 font-mono text-[12.5px] leading-relaxed">
          <p>
            <span className="text-muted">record</span> c = min({CONTRIBUTION_CAP}, strength x weight x max({DECAY_FLOOR}, 0.5 ^ (age days / {DECAY_HALF_LIFE_DAYS})))
          </p>
          <p>
            <span className="text-muted">skill </span> level = 100 x (1 - product(1 - c))
          </p>
          <p>
            <span className="text-muted">gap   </span> gap = max(0, required - level) x importance
          </p>
          <p>
            <span className="text-muted">score </span> CIS = round(10 x sum(w x subscore) / sum(w)), measured subscores only
          </p>
          <p>
            <span className="text-muted">shown </span> only when coverage sum(w measured) is at least {DISPLAY_MIN_CONFIDENCE.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
