import { NextResponse } from "next/server";
import { getActor } from "@/server/auth";
import { authorize } from "@/server/authorize";
import { exportAccount } from "@/server/repo";
import { ENGINE_VERSION } from "@/engine";

export const dynamic = "force-dynamic";

export async function GET() {
  const actor = await getActor();
  if (!actor) return NextResponse.json({ error: "Sign in to export your data." }, { status: 401 });
  authorize(actor, "export", { type: "account", ownerId: actor.userId });
  const data = await exportAccount(actor.userId);
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), engineVersion: ENGINE_VERSION, note: "Scores are not stored; they are recomputed from this evidence.", account: data }, null, 2);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="careeros-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
