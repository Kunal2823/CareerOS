"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { registerAction } from "@/server/actions";

function Shell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">{lead}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function ErrorText({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <p role="alert" className="rounded-[6px] border border-neg/50 bg-raised p-3 text-sm">
      {msg}
    </p>
  );
}

async function signInWith(email: string, password: string): Promise<string | null> {
  const res = await signIn("credentials", { email, password, redirect: false });
  if (!res || res.error) {
    return res?.error === "RateLimited" ? "Too many sign-in attempts. Wait a few minutes and try again." : "That email and password do not match an account.";
  }
  return null;
}

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Shell title="Sign in" lead="Use the email and password you registered with.">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const f = new FormData(e.currentTarget);
          setBusy(true);
          setError(null);
          const err = await signInWith(String(f.get("email")), String(f.get("password")));
          setBusy(false);
          if (err) return setError(err);
          router.replace("/app");
          router.refresh();
        }}
      >
        <ErrorText msg={error} />
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" autoComplete="email" required className="field mt-1" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input name="password" type="password" autoComplete="current-password" required className="field mt-1" />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Signing in" : "Sign in"}
        </button>
        <p className="text-sm text-muted">
          No account yet?{" "}
          <Link href="/register" className="link">
            Create one
          </Link>
          . There is no password reset in this version, so keep your password somewhere safe.
        </p>
      </form>
    </Shell>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Shell title="Create account" lead="An email and a password. Nothing else is required, and you can delete the account at any time.">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const f = new FormData(e.currentTarget);
          const email = String(f.get("email"));
          const password = String(f.get("password"));
          if (password !== String(f.get("confirm"))) return setError("The two passwords do not match.");
          setBusy(true);
          setError(null);
          const res = await registerAction({ email, password, displayName: String(f.get("displayName") ?? "") });
          if (!res.ok) {
            setBusy(false);
            return setError(res.error ?? "The account could not be created.");
          }
          const err = await signInWith(email, password);
          setBusy(false);
          if (err) return setError("Your account was created, but signing in failed. Try signing in.");
          router.replace("/onboarding");
          router.refresh();
        }}
      >
        <ErrorText msg={error} />
        <label className="block">
          <span className="label">Name to show (optional)</span>
          <input name="displayName" maxLength={80} autoComplete="nickname" className="field mt-1" />
        </label>
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" autoComplete="email" required className="field mt-1" />
        </label>
        <label className="block">
          <span className="label">Password, at least 10 characters</span>
          <input name="password" type="password" autoComplete="new-password" minLength={10} required className="field mt-1" />
        </label>
        <label className="block">
          <span className="label">Repeat password</span>
          <input name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field mt-1" />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Creating account" : "Create account"}
        </button>
        <p className="text-sm text-muted">
          By creating an account you agree to the{" "}
          <Link href="/terms" className="link">
            terms
          </Link>{" "}
          and the{" "}
          <Link href="/privacy" className="link">
            privacy policy
          </Link>
          . Already registered?{" "}
          <Link href="/sign-in" className="link">
            Sign in
          </Link>
          .
        </p>
      </form>
    </Shell>
  );
}
