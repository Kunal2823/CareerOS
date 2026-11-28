"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { MessageSquare, Search } from "lucide-react";
import { useCareer } from "./CareerProvider";
import { navFor } from "./nav";

interface Item {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

/** Ctrl or Cmd plus K. Jumps to any page or sends the typed text to NOVA. Keyboard only, no pointer tracking. */
export function CommandPalette() {
  const { mode, basePath } = useCareer();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const restore = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        restore.current = document.activeElement as HTMLElement | null;
        setOpen((o) => !o);
        setQ("");
        setActive(0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else restore.current?.focus?.();
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const nav = navFor(mode).map((n) => ({
      id: `go-${n.slug}`,
      label: n.label,
      hint: "Go to",
      run: () => router.push(n.slug ? `${basePath}/${n.slug}` : basePath),
    }));
    const needle = q.trim().toLowerCase();
    const filtered = needle ? nav.filter((i) => i.label.toLowerCase().includes(needle)) : nav;
    return needle
      ? [...filtered, { id: "ask", label: `Ask NOVA: ${q.trim()}`, hint: "Rule-based", run: () => router.push(`${basePath}/nova?q=${encodeURIComponent(q.trim())}`) }]
      : filtered;
  }, [mode, basePath, q, router]);

  if (!open) return null;
  const choose = (i: Item | undefined) => {
    if (!i) return;
    setOpen(false);
    i.run();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-bg/80 px-4 pt-[12vh]" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="w-full max-w-lg overflow-hidden rounded-[6px] border border-line bg-surface" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search aria-hidden size={16} className="text-muted" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `pal-${items[active].id}` : undefined}
            aria-label="Search pages or ask NOVA"
            className="min-h-12 w-full bg-transparent text-sm outline-none"
            placeholder="Go to a page, or type a question for NOVA"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(items.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(items[active]);
              } else if (e.key === "Tab") e.preventDefault();
            }}
          />
          <kbd className="tag">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-1">
          {items.map((i, idx) => (
            <li
              key={i.id}
              id={`pal-${i.id}`}
              role="option"
              aria-selected={idx === active}
              className={`flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-[6px] px-3 text-sm ${idx === active ? "bg-raised text-ink" : "text-muted"}`}
              onClick={() => choose(i)}
            >
              <span className="flex items-center gap-2">
                {i.id === "ask" && <MessageSquare aria-hidden size={14} />}
                {i.label}
              </span>
              <span className="label">{i.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
