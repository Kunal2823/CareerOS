import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountsOff } from "@/components/auth/AccountsOff";
import { RegisterForm } from "@/components/auth/AuthForms";
import { accountsEnabled, getActor } from "@/server/auth";

export const metadata: Metadata = { title: "Create account" };

export default async function Page() {
  if (!accountsEnabled()) return <AccountsOff />;
  if (await getActor()) redirect("/app");
  return <RegisterForm />;
}
