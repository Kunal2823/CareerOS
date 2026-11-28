import "server-only";
import { randomUUID } from "node:crypto";
import type { CareerState } from "@/data/seed";
import { CommandError, CommandSchema, reduce } from "@/lib/career/reducer";
import { authorize, type Actor } from "./authorize";
import { hit, RateLimitError } from "./rate-limit";
import { loadState, persistDiff } from "./repo";

export type CommandResult = { ok: true; state: CareerState } | { ok: false; error: string };

/** The server's clock, injected into the engine as an ISO date. */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function serverId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "")}`;
}

export async function readCareer(actor: Actor): Promise<{ state: CareerState; onboarded: boolean }> {
  authorize(actor, "read", { type: "career", ownerId: actor.userId });
  const loaded = await loadState(actor.userId);
  if (!loaded) throw new CommandError("Account not found.");
  return loaded;
}

/**
 * Runs one command for one actor through the shared reducer and persists the result.
 * The user id always comes from the session, never from the client.
 */
export async function executeCommand(actor: Actor, raw: unknown): Promise<CommandResult> {
  const parsed = CommandSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That input is not valid." };
  authorize(actor, "write", { type: "career", ownerId: actor.userId });
  try {
    await hit("mutation", actor.userId);
  } catch (e) {
    if (e instanceof RateLimitError) return { ok: false, error: `Too many changes in a short time. Wait ${e.retryAfterSeconds} seconds.` };
    throw e;
  }
  const { state: before } = await readCareer(actor);
  let after: CareerState;
  try {
    after = reduce(before, parsed.data, { now: today(), newId: serverId });
  } catch (e) {
    if (e instanceof CommandError) return { ok: false, error: e.message };
    throw e;
  }
  if (after !== before) await persistDiff(actor.userId, before, after);
  const { state } = await readCareer(actor);
  return { ok: true, state };
}
