import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountsOff } from "@/components/auth/AccountsOff";
import { SignInForm } from "@/components/auth/AuthForms";
import { accountsEnabled, getActor } from "@/server/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page() {
  if (!accountsEnabled()) return <AccountsOff />;
  if (await getActor()) redirect("/app");
  return <SignInForm />;
}
