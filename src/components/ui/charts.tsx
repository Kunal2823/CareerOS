/** Small custom SVG charts. Each one is paired with a table or text equivalent where it is used. */

export function Bar({ value, max = 100, target, label }: { value: number | null; max?: number; target?: number; label: string }) {
  const pct = value === null ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  const tPct = target === undefined ? null : Math.max(0, Math.min(100, (target / max) * 100));
  return (
    <svg role="img" aria-label={label} viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2 w-full">
      <rect x="0" y="0" width="100" height="8" fill="var(--color-raised)" />
      {value !== null && <rect x="0" y="0" width={pct} height="8" fill="var(--color-ink)" fillOpacity="0.75" />}
      {tPct !== null && <rect x={Math.min(99.4, tPct)} y="0" width="0.8" height="8" fill="var(--color-accent)" />}
    </svg>
  );
}

export function Sparkline({ points, label, width = 160, height = 36 }: { points: number[]; label: string; width?: number; height?: number }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  const xy = points.map((p, i) => [i * step, height - 3 - ((p - min) / span) * (height - 6)] as const);
  const d = xy.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = xy[xy.length - 1]!;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="overflow-visible">
      <path d={d} fill="none" stroke="var(--color-muted)" strokeWidth="1.5" />
      <rect x={last[0] - 2.5} y={last[1] - 2.5} width="5" height="5" fill="var(--color-accent)" />
    </svg>
  );
}

export function Radar({ axes, label, size = 260 }: { axes: { label: string; value: number | null }[]; label: string; size?: number }) {
  const c = size / 2;
  const r = c - 44;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(a) * r * (v / 100), c + Math.sin(a) * r * (v / 100)] as const;
  };
  const ring = (v: number) =>
    axes
      .map((_, i) => pt(i, v))
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
  const shape = axes.map((a, i) => pt(i, a.value ?? 0)).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} className="h-auto w-full max-w-[320px]">
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="var(--color-line)" strokeWidth="1" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--color-line)" strokeWidth="1" />;
      })}
      <polygon points={shape} fill="var(--color-accent)" fillOpacity="0.16" stroke="var(--color-accent)" strokeWidth="1.5" />
      {axes.map((a, i) => {
        const [x, y] = pt(i, 118);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill={a.value === null ? "var(--color-muted)" : "var(--color-ink)"} fontFamily="var(--font-mono)">
            {a.label}
            {a.value === null ? " (n/a)" : ""}
          </text>
        );
      })}
    </svg>
  );
}
