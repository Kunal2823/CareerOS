import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-24 md:px-8">
        <p className="label">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">This page does not exist.</h1>
        <p className="mt-3 text-muted">The link may be old or mistyped. Start from the home page or open the demo.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className="btn btn-primary">
            Home
          </Link>
          <Link href="/demo" className="btn btn-secondary">
            Open the demo
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
