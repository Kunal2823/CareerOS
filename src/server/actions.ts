"use server";

import { CommandError } from "@/lib/career/reducer";
import { ForbiddenError } from "./authorize";
import { accountsEnabled, getActor, registerUser } from "./auth";
import { executeCommand, readCareer, today, type CommandResult } from "./career";
import { onboardingCommands, OnboardingSchema } from "@/lib/career/onboarding";
import { deleteAccount, markOnboarded } from "./repo";
import { hit, RateLimitError } from "./rate-limit";
import { authorize } from "./authorize";

const SIGNED_OUT = "Your session has ended. Sign in again to continue.";

export async function runCommandAction(cmd: unknown): Promise<CommandResult> {
  try {
    const actor = await getActor();
    if (!actor) return { ok: false, error: SIGNED_OUT };
    return await executeCommand(actor, cmd);
  } catch (e) {
    if (e instanceof CommandError) return { ok: false, error: e.message };
    if (e instanceof ForbiddenError) return { ok: false, error: "Not allowed." };
    console.error("runCommandAction failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "The change could not be saved. Nothing was changed. Try again." };
  }
}

export async function registerAction(input: { email: string; password: string; displayName?: string }): Promise<{ ok: boolean; error?: string }> {
  if (!accountsEnabled()) return { ok: false, error: "Accounts are not configured on this deployment." };
  try {
    const res = await registerUser(input);
    return res.ok ? { ok: true } : { ok: false, error: res.error };
  } catch {
    return { ok: false, error: "The account could not be created. Try again in a minute." };
  }
}

export async function onboardAction(raw: unknown): Promise<{ ok: boolean; error?: string }> {
  const actor = await getActor();
  if (!actor) return { ok: false, error: SIGNED_OUT };
  const parsed = OnboardingSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Choose a target role and weekly hours between 1 and 60." };
  const { onboarded } = await readCareer(actor);
  if (onboarded) return { ok: true };
  for (const cmd of onboardingCommands(parsed.data, today())) {
    const res = await executeCommand(actor, cmd);
    if (!res.ok) return { ok: false, error: res.error };
  }
  await markOnboarded(actor.userId);
  return { ok: true };
}

export async function deleteAccountAction(confirmation: string): Promise<{ ok: boolean; error?: string }> {
  const actor = await getActor();
  if (!actor) return { ok: false, error: SIGNED_OUT };
  if (confirmation.trim().toLowerCase() !== "delete my account") return { ok: false, error: 'Type "delete my account" to confirm.' };
  try {
    authorize(actor, "delete", { type: "account", ownerId: actor.userId });
    await hit("mutation", actor.userId);
    await deleteAccount(actor.userId);
    return { ok: true };
  } catch (e) {
    if (e instanceof RateLimitError) return { ok: false, error: "Too many requests. Wait a minute and try again." };
    return { ok: false, error: "The account could not be deleted. Nothing was removed. Try again." };
  }
}
