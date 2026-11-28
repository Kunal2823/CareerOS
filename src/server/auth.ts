import "server-only";
import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { dbConfigured, getDb } from "./db";
import { hit, RateLimitError } from "./rate-limit";
import type { Actor } from "./authorize";

// Auth.js v4 reads NEXTAUTH_URL; accept the newer AUTH_URL name too.
if (process.env.AUTH_URL && !process.env.NEXTAUTH_URL) process.env.NEXTAUTH_URL = process.env.AUTH_URL;

export const BCRYPT_COST = 12;
export const PASSWORD_MIN = 10;

let dummyHash: string | null = null;
function timingHash(): string {
  dummyHash ??= bcrypt.hashSync("timing-equaliser-not-a-password", BCRYPT_COST);
  return dummyHash;
}

export function accountsEnabled(): boolean {
  return dbConfigured() && !!process.env.AUTH_SECRET?.trim();
}

export const CredentialsSchema = z.object({
  email: z.email().max(200).transform((e) => e.trim().toLowerCase()),
  password: z.string().min(PASSWORD_MIN).max(200),
});

export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/sign-in" },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(raw) {
        if (!accountsEnabled()) return null;
        const parsed = CredentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        try {
          await hit("signIn", email);
        } catch (e) {
          if (e instanceof RateLimitError) throw new Error("RateLimited");
          throw e;
        }
        const db = await getDb();
        const user = await db.user.findUnique({ where: { email }, select: { id: true, email: true, passwordHash: true } });
        // Compare even when the user is missing, so timing does not reveal which emails exist.
        const ok = await bcrypt.compare(password, user?.passwordHash ?? timingHash());
        if (!user || !ok) return null;
        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.uid === "string") (session.user as { id?: string }).id = token.uid;
      return session;
    },
  },
};

export class UnauthenticatedError extends Error {}

/** The signed-in actor, or null. Also checks the user still exists, so a deleted account's token is dead. */
export async function getActor(): Promise<Actor | null> {
  if (!accountsEnabled()) return null;
  const session = await getServerSession(authOptions);
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const db = await getDb();
  const exists = await db.user.findUnique({ where: { id }, select: { id: true } });
  return exists ? { userId: id } : null;
}

export async function requireSession(): Promise<Actor> {
  const actor = await getActor();
  if (!actor) throw new UnauthenticatedError();
  return actor;
}

export async function registerUser(input: { email: string; password: string; displayName?: string }): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const parsed = CredentialsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: `Use a valid email and a password of at least ${PASSWORD_MIN} characters.` };
  }
  const { email, password } = parsed.data;
  try {
    await hit("register", email);
  } catch (e) {
    if (e instanceof RateLimitError) return { ok: false, error: "Too many attempts. Wait a few minutes and try again." };
    throw e;
  }
  const db = await getDb();
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const user = await db.user.create({
      data: { email, passwordHash, profile: { create: { displayName: (input.displayName ?? "").trim().slice(0, 80) } } },
      select: { id: true },
    });
    return { ok: true, userId: user.id };
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { ok: false, error: "An account with that email already exists. Sign in instead." };
    throw e;
  }
}
