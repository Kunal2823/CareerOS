import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./Hero.module.css";

// Drop the photograph at public/hero/graduation.jpg (2400px wide or more, wide crop).
// Until the file exists, the flat panel behind it shows instead.
const PHOTO = "/hero/graduation.jpg";

const STEPS = [
  ["01", "Add your evidence"],
  ["02", "See the gap to your role"],
  ["03", "Do the one action that closes most of it"],
] as const;

function delay(ms: number) {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

export function Hero() {
  return (
    <section aria-labelledby="hero-h" className="relative overflow-hidden border-b border-line">
      <div className="mx-auto max-w-[2000px] px-5 pb-10 pt-12 sm:px-8 lg:px-12 lg:pb-14 lg:pt-20 xl:px-16 2xl:px-24 2xl:pt-24">
        {/* Row one: headline left, supporting copy and actions right */}
        <div className="grid items-end gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className={`${styles.rise} label flex items-center gap-3`} style={delay(0)}>
              <span aria-hidden className="inline-block h-px w-10 bg-accent" />
              Evidence-based career direction
            </p>
            <h1
              id="hero-h"
              className={`${styles.rise} mt-6 text-balance text-[clamp(44px,6.1vw,128px)] font-semibold leading-[0.98] tracking-[-0.035em] 2xl:mt-8`}
              style={delay(120)}
            >
              Your future doesn&rsquo;t have to be a <span className={styles.mark}>guess.</span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-3 2xl:pl-8">
            <p className={`${styles.rise} max-w-[34ch] text-lg leading-relaxed text-muted xl:text-xl 2xl:text-2xl 2xl:leading-snug`} style={delay(320)}>
              Discover your potential. Find your direction. Build a career with purpose.
            </p>
            <div className={`${styles.rise} mt-8 flex flex-wrap gap-3 2xl:mt-10`} style={delay(460)}>
              <Link href="/register" className="btn btn-primary min-h-[52px] px-7 text-base">
                Get Started
                <ArrowRight aria-hidden size={17} />
              </Link>
              <Link href="/demo" className="btn btn-secondary min-h-[52px] px-7 text-base">
                Explore CareerOS
              </Link>
            </div>
          </div>
        </div>

        {/* Row two: cinematic photograph across the full width */}
        <div className="relative mt-12 lg:mt-16 2xl:mt-20">
          <div
            className={`${styles.frame} relative h-[clamp(280px,56vw,360px)] overflow-hidden rounded-[6px] border border-line bg-surface lg:h-[clamp(380px,37vw,780px)]`}
          >
            <span aria-hidden className="label absolute inset-0 flex items-center justify-center">
              public/hero/graduation.jpg
            </span>
            <div
              aria-hidden
              className={`${styles.photo} absolute inset-0 bg-cover bg-[position:50%_32%] bg-no-repeat`}
              style={{ backgroundImage: `url(${PHOTO})` }}
            />
            {/* flat tint so the photograph sits inside the dark theme */}
            <div aria-hidden className="absolute inset-0 bg-bg/25" />
          </div>

          {/* corner ticks */}
          <span aria-hidden className={`${styles.tick} absolute -left-px -top-px h-5 w-5 border-l-2 border-t-2 border-accent`} />
          <span aria-hidden className={`${styles.tick} absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-accent`} />
        </div>

        {/* Row three: what the product does, in order */}
        <ol className={`${styles.steps} mt-6 grid gap-x-10 gap-y-4 md:grid-cols-3 lg:mt-8`}>
          {STEPS.map(([n, t]) => (
            <li key={n} className="flex items-baseline gap-4 border-t border-line pt-4">
              <span className="num text-xs text-accent">{n}</span>
              <span className="text-sm text-muted xl:text-base">{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
