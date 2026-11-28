"use client";

import { useEffect, useRef } from "react";

/**
 * Tabular figure. When the value changes it tweens for under 300ms by writing to
 * the DOM node directly; React always renders the final value. Off under reduced motion.
 */
export function Num({ value, digits = 0, className = "" }: { value: number | null; digits?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);

  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    const el = ref.current;
    if (!el || value === null || from === null || from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const dur = 240;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - (1 - p) ** 3;
      el.textContent = (from + (value - from) * e).toFixed(digits);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = value.toFixed(digits);
    };
  }, [value, digits]);

  return (
    <span ref={ref} className={`num ${className}`}>
      {value === null ? "n/a" : value.toFixed(digits)}
    </span>
  );
}
