"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-4 py-24">
      <p className="label">Error</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Something went wrong on our side.</h1>
      <p className="mt-3 text-muted">Nothing you saved was changed. Try again, and if it keeps happening, come back later.</p>
      <div className="mt-8 flex gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn-secondary">
          Home
        </Link>
      </div>
    </main>
  );
}
