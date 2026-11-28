"use client";

import { useState } from "react";
import { Check, Play, X } from "lucide-react";
import { ENGINE_VERSION } from "@/engine";
import { CHECK_META, runEngineChecks, type CheckResult } from "@/data/engine-checks";
import { PageHead } from "../parts";

export function EngineChecks() {
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const passed = results?.filter((r) => r.pass).length ?? 0;

  return (
    <div>
      <PageHead
        title="Engine checks"
        lead={`The 20 reference fixtures for engine ${ENGINE_VERSION}, run now in your browser against the same code that computes every number on this site.`}
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            const t = performance.now();
            const r = runEngineChecks();
            setMs(performance.now() - t);
            setResults(r);
          }}
        >
          <Play aria-hidden size={15} /> {results ? "Run again" : "Run 20 checks"}
        </button>
      </PageHead>
      {results && (
        <p role="status" className="mb-4 text-sm">
          <span className={`num ${passed === results.length ? "text-pos" : "text-neg"}`}>
            {passed} of {results.length} passed
          </span>
          <span className="num text-muted"> in {ms?.toFixed(1)} ms</span>
        </p>
      )}
      <div className="relative overflow-x-auto rounded-[6px] border border-line">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-raised text-left">
            <tr>
              <th className="label px-3 py-2 font-normal">#</th>
              <th className="label px-3 py-2 font-normal">Input</th>
              <th className="label px-3 py-2 font-normal">Expected</th>
              <th className="label px-3 py-2 font-normal">Actual</th>
              <th className="label px-3 py-2 font-normal">Result</th>
            </tr>
          </thead>
          <tbody>
            {(results ?? CHECK_META).map((r) => (
              <tr key={r.id} className="border-t border-line align-top">
                <td className="num px-3 py-2 text-muted">{r.id}</td>
                <td className="px-3 py-2">{r.input}</td>
                <td className="num px-3 py-2">{r.expected}</td>
                <td className="num px-3 py-2">{results ? r.actual : <span className="text-muted">not run</span>}</td>
                <td className="px-3 py-2">
                  {!results ? (
                    <span className="text-muted">not run</span>
                  ) : r.pass ? (
                    <span className="inline-flex items-center gap-1 text-pos">
                      <Check aria-hidden size={14} /> pass
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-neg">
                      <X aria-hidden size={14} /> fail
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
