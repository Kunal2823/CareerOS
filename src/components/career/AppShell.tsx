"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, RotateCcw, X } from "lucide-react";
import { Wordmark } from "@/components/site/Wordmark";
import { useCareer } from "./CareerProvider";
import { navFor } from "./nav";
import { CommandPalette } from "./CommandPalette";

function ResetDemo() {
  const { reset } = useCareer();
  const [confirm, setConfirm] = useState(false);
  if (!reset) return null;
  return confirm ? (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span>Discard your demo changes?</span>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => {
          reset();
          setConfirm(false);
        }}
      >
        Reset
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>
        Cancel
      </button>
    </div>
  ) : (
    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirm(true)}>
      <RotateCcw aria-hidden size={13} /> Reset Demo
    </button>
  );
}

export function AppShell({ account, children }: { account?: React.ReactNode; children: React.ReactNode }) {
  const { mode, basePath } = useCareer();
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const items = navFor(mode);
  const href = (slug: string) => (slug ? `${basePath}/${slug}` : basePath);
  const isActive = (slug: string) => (slug ? pathname === href(slug) || pathname.startsWith(`${href(slug)}/`) : pathname === basePath);
  const primary = items.filter((i) => i.mobile);
  const rest = items.filter((i) => !i.mobile);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface md:flex">
        <div className="flex h-14 items-center border-b border-line px-4">
          <Wordmark href="/" />
        </div>
        <nav aria-label="App" className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {items.map((n) => (
              <li key={n.slug}>
                <Link
                  href={href(n.slug)}
                  aria-current={isActive(n.slug) ? "page" : undefined}
                  className={`flex min-h-9 items-center gap-2.5 rounded-[6px] px-2.5 text-sm transition-colors ${
                    isActive(n.slug) ? "bg-raised text-ink" : "text-muted hover:bg-raised/60 hover:text-ink"
                  }`}
                >
                  <n.icon aria-hidden size={16} className={isActive(n.slug) ? "text-accent" : ""} />
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="border-t border-line px-3 pt-3 text-xs text-muted">
          <kbd className="tag">Ctrl K</kbd> or <kbd className="tag">Cmd K</kbd> to jump or ask NOVA
        </p>
        <div className="p-3 text-xs text-muted">{account ?? <p>Sample data, in memory only.</p>}</div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-2 md:px-8">
          <div className="flex items-center gap-3">
            <span className="md:hidden">
              <Wordmark href="/" />
            </span>
            {mode === "demo" ? (
              <span className="tag border-accent/60 text-accent">DEMO</span>
            ) : (
              <span className="tag border-pos/60 text-pos">YOUR ACCOUNT</span>
            )}
            {mode === "demo" && <span className="hidden text-sm text-muted sm:inline">Sample profile: Alex Carter (fictional). Changes stay in this tab.</span>}
          </div>
          <div className="flex items-center gap-2">
            {mode === "demo" ? <ResetDemo /> : null}
            <span id="shell-actions" />
          </div>
        </div>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-8 md:px-8 md:pb-16">
          {children}
        </main>
      </div>

      <CommandPalette />

      {/* Mobile bottom tabs */}
      <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden">
        {more && (
          <ul className="grid max-h-[60dvh] grid-cols-2 gap-1 overflow-y-auto border-b border-line p-2">
            {rest.map((n) => (
              <li key={n.slug}>
                <Link
                  href={href(n.slug)}
                  onClick={() => setMore(false)}
                  aria-current={isActive(n.slug) ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-[6px] px-3 text-sm ${isActive(n.slug) ? "bg-raised text-ink" : "text-muted"}`}
                >
                  <n.icon aria-hidden size={16} /> {n.label}
                </Link>
              </li>
            ))}
            {account && <li className="col-span-2 px-3 py-2 text-xs text-muted">{account}</li>}
          </ul>
        )}
        <ul className="grid grid-cols-5">
          {primary.map((n) => (
            <li key={n.slug}>
              <Link
                href={href(n.slug)}
                aria-current={isActive(n.slug) ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${isActive(n.slug) ? "text-accent" : "text-muted"}`}
              >
                <n.icon aria-hidden size={18} />
                {n.label.split(" ")[0]}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore((v) => !v)}
              className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] ${more ? "text-accent" : "text-muted"}`}
            >
              {more ? <X aria-hidden size={18} /> : <Menu aria-hidden size={18} />}
              More
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
