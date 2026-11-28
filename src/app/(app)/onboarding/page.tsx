import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountsOff } from "@/components/auth/AccountsOff";
import { Onboarding } from "@/components/auth/Onboarding";
import { SiteHeader } from "@/components/site/SiteChrome";
import { accountsEnabled, getActor } from "@/server/auth";
import { readCareer, today } from "@/server/career";

export const metadata: Metadata = { title: "Set up", robots: { index: false, follow: false } };

export default async function OnboardingPage() {
  if (!accountsEnabled()) return <AccountsOff />;
  const actor = await getActor();
  if (!actor) redirect("/sign-in");
  const { state, onboarded } = await readCareer(actor);
  if (onboarded) redirect("/app");
  return (
    <>
      <SiteHeader minimal />
      <main id="main">
        <Onboarding now={today()} initialName={state.profile.displayName} />
      </main>
    </>
  );
}
