export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-14 md:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="num mt-3 text-sm text-muted">Last updated {updated}</p>
        </header>
        <div className="prose-body space-y-8 lg:col-span-8 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-ink/90 [&_section>*+*]:mt-3 [&_ul]:space-y-1.5">
          {children}
        </div>
      </div>
    </article>
  );
}
