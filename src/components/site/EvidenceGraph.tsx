"use client";

import { useState } from "react";
import { DEMO_NOW } from "@/engine";
import { seedState } from "@/data/seed";
import { skillName } from "@/data/taxonomy";
import { modelOf } from "@/lib/career/reducer";
import { lv10 } from "@/components/career/parts";

type Node = { id: string; label: string; x: number; y: number; kind: "you" | "skill" | "proof" | "goal" | "gap" };

const M = modelOf(seedState(), DEMO_NOW);
const lv = (id: string) => `${skillName(id)} ${lv10(M.levels[id]?.level)}`;
const gapA = M.gaps[0]?.skillId ?? "aws";
const gapB = M.gaps[1]?.skillId ?? "cloud";

const NODES: Node[] = [
  { id: "you", label: "You", x: 300, y: 170, kind: "you" },
  { id: "p1", label: "WorkQueue project", x: 90, y: 60, kind: "proof" },
  { id: "p2", label: "Internship", x: 70, y: 170, kind: "proof" },
  { id: "p3", label: "Contest results", x: 90, y: 280, kind: "proof" },
  { id: "s1", label: lv("java"), x: 190, y: 60, kind: "skill" },
  { id: "s2", label: lv("postgresql"), x: 180, y: 115, kind: "skill" },
  { id: "s3", label: lv("dsa"), x: 190, y: 280, kind: "skill" },
  { id: "g", label: "Backend SWE", x: 520, y: 170, kind: "goal" },
  { id: "x1", label: `${skillName(gapA)} gap`, x: 430, y: 60, kind: "gap" },
  { id: "x2", label: `${skillName(gapB)} gap`, x: 450, y: 280, kind: "gap" },
];

const EDGES: [string, string][] = [
  ["p1", "s1"],
  ["p1", "s2"],
  ["p2", "s1"],
  ["p3", "s3"],
  ["s1", "you"],
  ["s2", "you"],
  ["s3", "you"],
  ["you", "g"],
  ["you", "x1"],
  ["you", "x2"],
  ["x1", "g"],
  ["x2", "g"],
];

const DESC: Record<Node["kind"], string> = {
  you: "your profile",
  proof: "proof you added",
  skill: "computed skill level",
  goal: "target role",
  gap: "gap to the role",
};

/** Static SVG. Hover or keyboard focus highlights a node's connections; nothing animates. */
export function EvidenceGraph() {
  const [focus, setFocus] = useState<string | null>(null);
  const linked = (id: string) => !focus || id === focus || EDGES.some(([a, b]) => (a === focus && b === id) || (b === focus && a === id));
  const edgeOn = (a: string, b: string) => !focus || a === focus || b === focus;
  const pos = (id: string) => NODES.find((n) => n.id === id)!;

  return (
    <figure>
      <svg viewBox="0 0 600 340" className="h-auto w-full" role="group" aria-label="Evidence graph for the sample profile">
        {EDGES.map(([a, b]) => {
          const p = pos(a);
          const q = pos(b);
          return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={edgeOn(a, b) && focus ? "var(--color-accent)" : "var(--color-line)"} strokeWidth={edgeOn(a, b) && focus ? 1.5 : 1} />;
        })}
        {NODES.map((n) => {
          const on = linked(n.id);
          const w = n.kind === "you" ? 64 : n.label.length * 6.6 + 18;
          const fill = n.kind === "you" || n.kind === "goal" ? "var(--color-raised)" : "var(--color-surface)";
          const stroke = n.kind === "you" ? "var(--color-accent)" : n.kind === "gap" ? "var(--color-neg)" : n.kind === "skill" ? "var(--color-pos)" : "var(--color-line)";
          return (
            <g
              key={n.id}
              tabIndex={0}
              role="img"
              aria-label={`${n.label}, ${DESC[n.kind]}`}
              onFocus={() => setFocus(n.id)}
              onBlur={() => setFocus(null)}
              onMouseEnter={() => setFocus(n.id)}
              onMouseLeave={() => setFocus(null)}
              opacity={on ? 1 : 0.3}
              className="cursor-default outline-none [&:focus-visible>rect]:stroke-[var(--color-accent)] [&:focus-visible>rect]:[stroke-width:2]"
              style={{ transition: "opacity 120ms" }}
            >
              <rect x={n.x - w / 2} y={n.y - 14} width={w} height={28} rx={n.kind === "you" ? 6 : 2} fill={fill} stroke={stroke} strokeWidth={1} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11.5" fill="var(--color-ink)" fontFamily="var(--font-mono)">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 text-sm text-muted">
        Proof (grey) feeds computed skill levels (green), which are compared with the target role to give gaps (red). Levels shown are the sample profile&apos;s computed values. Focus a node with Tab to trace it.
      </figcaption>
    </figure>
  );
}
