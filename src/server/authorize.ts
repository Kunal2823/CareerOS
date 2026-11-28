export interface Actor {
  userId: string;
}

export type Action = "read" | "write" | "export" | "delete";

export type Resource = { type: "career"; ownerId: string } | { type: "account"; ownerId: string };

export class ForbiddenError extends Error {
  constructor() {
    super("Not allowed");
  }
}

/** Deny by default. The only grant in this version: a user may do anything to what they own. */
export function authorize(actor: Actor | null, action: Action, resource: Resource): void {
  const allowed =
    !!actor &&
    typeof actor.userId === "string" &&
    actor.userId.length > 0 &&
    actor.userId === resource.ownerId &&
    (["read", "write", "export", "delete"] as const).includes(action);
  if (!allowed) throw new ForbiddenError();
}
