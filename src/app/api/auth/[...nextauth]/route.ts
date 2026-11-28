import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { accountsEnabled, authOptions } from "@/server/auth";

export const dynamic = "force-dynamic";

const handler = NextAuth(authOptions);

function off() {
  return NextResponse.json({ error: "Accounts are not configured on this deployment" }, { status: 503 });
}

export async function GET(req: Request, ctx: { params: Promise<{ nextauth: string[] }> }) {
  return accountsEnabled() ? handler(req, ctx) : off();
}

export async function POST(req: Request, ctx: { params: Promise<{ nextauth: string[] }> }) {
  return accountsEnabled() ? handler(req, ctx) : off();
}
