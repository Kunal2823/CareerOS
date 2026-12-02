"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Menu, RotateCcw, X } from "lucide-react";
import { Wordmark } from "@/components/site/Wordmark";
import { useCareer } from "./CareerProvider";
import { groupsFor, type ResolvedGroup } from "./nav";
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

const hrefFor = (basePath: string, slug: string) => (slug ? `${basePath}/${slug}` : basePath);
const groupHref = (basePath: string, g: ResolvedGroup) => hrefFor(basePath, g.pages[0]?.slug ?? "");

/** Tabs that link the pages of one group, so the old pages stay one click away. */
function GroupTabs({ group, current, basePath }: { group: ResolvedGroup; current: string; basePath: string }) {
  if (group.pages.length < 2) return null;
  return (
    <nav aria-label={`${group.label} pages`} className="-mt-2 mb-6 flex gap-1 overflow-x-auto border-b border-line">
      {group.pages.map((p) => {
        const active = p.slug === current;
        return (
          <Link
            key={p.slug}
            href={hrefFor(basePath, p.slug)}
            aria-current={active ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-sm transition-colors md:min-h-10 ${
              active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {p.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ account, children }: { account?: React.ReactNode; children: React.ReactNode }) {
  const { mode, basePath } = useCareer();
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const groups = groupsFor(mode);
  const primary = groups.filter((g) => !g.advanced);
  const advanced = groups.find((g) => g.advanced);

  const current = pathname === basePath ? "" : pathname.startsWith(`${basePath}/`) ? (pathname.slice(basePath.length + 1).split("/")[0] ?? "") : "";
  const currentGroup = groups.find((g) => g.pages.some((p) => p.slug === current));
  const advancedActive = Boolean(advanced && currentGroup?.id === advanced.id);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface md:flex">
        <div className="flex h-14 items-center border-b border-line px-4">
          <Wordmark href="/" />
        </div>
        <nav aria-label="App" className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {primary.map((g) => {
              const active = currentGroup?.id === g.id;
              return (
                <li key={g.id}>
                  <Link
                    href={groupHref(basePath, g)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-10 items-center gap-2.5 rounded-[6px] px-2.5 text-sm transition-colors ${
                      active ? "bg-raised text-ink" : "text-muted hover:bg-raised/60 hover:text-ink"
                    }`}
                  >
                    <g.icon aria-hidden size={16} className={active ? "text-accent" : ""} />
                    {g.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          {advanced && (
            <details
              className="group mt-4 border-t border-line pt-3"
              open={advancedOpen || advancedActive}
              onToggle={(e) => setAdvancedOpen((e.currentTarget as HTMLDetailsElement).open)}
            >
              <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-[6px] px-2.5 text-xs text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                <ChevronRight aria-hidden size={13} className="transition-transform group-open:rotate-90" />
                Advanced
              </summary>
              <ul className="mt-1 space-y-0.5">
                {advanced.pages.map((n) => {
                  const active = n.slug === current;
                  return (
                    <li key={n.slug}>
                      <Link
                        href={hrefFor(basePath, n.slug)}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-9 items-center gap-2.5 rounded-[6px] px-2.5 text-sm transition-colors ${
                          active ? "bg-raised text-ink" : "text-muted hover:bg-raised/60 hover:text-ink"
                        }`}
                      >
                        <n.icon aria-hidden size={15} className={active ? "text-accent" : ""} />
                        {n.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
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
          {currentGroup && <GroupTabs group={currentGroup} current={current} basePath={basePath} />}
          {children}
        </main>
      </div>

      <CommandPalette />

      {/* Mobile bottom tabs: the five destinations, then More for Advanced and the account */}
      <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden">
        {more && (
          <ul className="grid max-h-[60dvh] grid-cols-2 gap-1 overflow-y-auto border-b border-line p-2">
            {advanced?.pages.map((n) => (
              <li key={n.slug}>
                <Link
                  href={hrefFor(basePath, n.slug)}
                  onClick={() => setMore(false)}
                  aria-current={n.slug === current ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-[6px] px-3 text-sm ${n.slug === current ? "bg-raised text-ink" : "text-muted"}`}
                >
                  <n.icon aria-hidden size={16} /> {n.label}
                </Link>
              </li>
            ))}
            {account && <li className="col-span-2 px-3 py-2 text-xs text-muted">{account}</li>}
          </ul>
        )}
        <ul className="grid grid-cols-6">
          {primary.map((g) => {
            const active = currentGroup?.id === g.id;
            return (
              <li key={g.id}>
                <Link
                  href={groupHref(basePath, g)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "text-accent" : "text-muted"}`}
                >
                  <g.icon aria-hidden size={18} />
                  {g.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore((v) => !v)}
              className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] ${more || advancedActive ? "text-accent" : "text-muted"}`}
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
