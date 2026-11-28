import Link from "next/link";
import { site } from "@/config/site";
import { Wordmark } from "./Wordmark";

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:gap-x-6 px-4 py-2 md:px-8">
        <Wordmark />
        <nav aria-label="Main" className="order-3 flex w-full gap-5 text-sm text-muted sm:order-none sm:w-auto">
          <Link href="/how-scoring-works" className="inline-flex min-h-9 items-center hover:text-ink">
            How scoring works
          </Link>
          <Link href="/demo" className="inline-flex min-h-9 items-center hover:text-ink">
            Demo
          </Link>
          <Link href="/privacy" className="inline-flex min-h-9 items-center hover:text-ink">
            Privacy
          </Link>
        </nav>
        <div className={minimal ? "hidden" : "flex items-center gap-2"}>
          <Link href="/sign-in" className="btn btn-ghost px-2 sm:px-4">
            Sign in
          </Link>
          <Link href="/register" className="btn btn-primary">
            Create account
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted md:grid-cols-12 md:px-8">
        <div className="md:col-span-6">
          <Wordmark />
          <p className="mt-3 max-w-[48ch]">Skill levels, role gaps and a ranked next action, computed from evidence you add. Operated by {site.operatorName}.</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
            <li>
              <Link href="/how-scoring-works" className="hover:text-ink">
                How scoring works
              </Link>
            </li>
            <li>
              <Link href="/demo" className="hover:text-ink">
                Demo
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-ink">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-ink">
                Terms
              </Link>
            </li>
            <li>
              {site.contactConfigured ? (
                <a href={`mailto:${site.contactEmail}`} className="hover:text-ink">
                  Contact
                </a>
              ) : (
                <Link href="/privacy#contact" className="hover:text-ink">
                  Contact
                </Link>
              )}
            </li>
          </ul>
        </nav>
        <p className="num text-xs md:col-span-12">
          {site.name}, operated by {site.operatorName}. Engine 2.1.0.
        </p>
      </div>
    </footer>
  );
}
