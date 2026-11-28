"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Download, Trash2 } from "lucide-react";
import { deleteAccountAction } from "@/server/actions";
import { PageHead } from "../parts";

export function Settings() {
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ready = confirm.trim().toLowerCase() === "delete my account";

  return (
    <div>
      <PageHead title="Settings" lead="Your data, on your terms." />
      <section className="grid gap-6 border-b border-line pb-10 md:grid-cols-12" aria-labelledby="exp-h">
        <div className="md:col-span-4">
          <h2 id="exp-h" className="font-semibold">
            Export my data
          </h2>
        </div>
        <div className="md:col-span-8">
          <p className="text-sm text-muted">
            Downloads a JSON file with your account email, profile, every evidence record including earlier versions and removals, projects, resume versions, saved jobs, applications and score snapshots. Scores are not included because they are recomputed from the evidence.
          </p>
          <a href="/api/account/export" className="btn btn-secondary mt-4" download>
            <Download aria-hidden size={15} /> Export my data
          </a>
        </div>
      </section>

      <section className="grid gap-6 pt-10 md:grid-cols-12" aria-labelledby="del-h">
        <div className="md:col-span-4">
          <h2 id="del-h" className="font-semibold text-neg">
            Delete my account
          </h2>
        </div>
        <form
          className="md:col-span-8"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ready || busy) return;
            setBusy(true);
            setError(null);
            const res = await deleteAccountAction(confirm);
            if (!res.ok) {
              setBusy(false);
              return setError(res.error ?? "The account could not be deleted.");
            }
            await signOut({ callbackUrl: "/?deleted=1" });
          }}
        >
          <p className="text-sm text-muted">This removes your account and every row it owns, immediately and permanently, then signs you out. Export first if you want a copy.</p>
          <label className="mt-4 block max-w-sm">
            <span className="label">Type &quot;delete my account&quot; to confirm</span>
            <input className="field mt-1" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          </label>
          {error && (
            <p role="alert" className="mt-3 text-sm text-neg">
              {error}
            </p>
          )}
          <button type="submit" className="btn mt-4 border-neg/60 text-neg hover:border-neg" disabled={!ready || busy}>
            <Trash2 aria-hidden size={15} /> {busy ? "Deleting" : "Delete my account"}
          </button>
        </form>
      </section>
    </div>
  );
}
