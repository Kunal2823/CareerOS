import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountsOff } from "@/components/auth/AccountsOff";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { accountsEnabled, getActor } from "@/server/auth";
import { readCareer, today } from "@/server/career";
import { getDb } from "@/server/db";
import { AccountRoot } from "./AccountRoot";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!accountsEnabled()) {
    return (
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          <AccountsOff />
        </main>
        <SiteFooter />
      </div>
    );
  }
  const actor = await getActor();
  if (!actor) redirect("/sign-in");
  const { state, onboarded } = await readCareer(actor);
  if (!onboarded) redirect("/onboarding");
  const db = await getDb();
  const user = await db.user.findUnique({ where: { id: actor.userId }, select: { email: true } });
  return (
    <AccountRoot initialState={state} now={today()} email={user?.email ?? ""}>
      {children}
    </AccountRoot>
  );
}
