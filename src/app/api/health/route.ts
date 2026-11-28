import { NextResponse } from "next/server";
import { ENGINE_VERSION } from "@/engine";
import { dbStatus } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await dbStatus();
  return NextResponse.json({ status: "ok", engineVersion: ENGINE_VERSION, db }, { headers: { "Cache-Control": "no-store" } });
}
