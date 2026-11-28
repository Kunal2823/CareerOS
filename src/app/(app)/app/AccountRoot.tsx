"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import type { CareerState } from "@/data/seed";
import { AppShell } from "@/components/career/AppShell";
import { CareerProvider } from "@/components/career/CareerProvider";
import { runCommandAction } from "@/server/actions";

export function AccountRoot({ initialState, now, email, children }: { initialState: CareerState; now: string; email: string; children: React.ReactNode }) {
  return (
    <CareerProvider mode="account" initialState={initialState} now={now} basePath="/app" send={runCommandAction}>
      <AppShell
        account={
          <div className="flex items-center justify-between gap-2">
            <span className="truncate" title={email}>
              {email}
            </span>
            <button type="button" className="btn btn-ghost btn-sm shrink-0" onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut aria-hidden size={13} /> Sign out
            </button>
          </div>
        }
      >
        {children}
      </AppShell>
    </CareerProvider>
  );
}
