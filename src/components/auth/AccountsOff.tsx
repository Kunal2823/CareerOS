import Link from "next/link";

export function AccountsOff() {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <h1 className="text-3xl font-semibold tracking-tight">Accounts are not configured on this deployment</h1>
      <p className="mt-3 text-muted">This site is running without a database, so sign-up and sign-in are switched off. The full product loop still works in the demo, in your browser, on a fictional sample profile.</p>
      <Link href="/demo" className="btn btn-primary mt-8">
        Open the demo
      </Link>
    </div>
  );
}
