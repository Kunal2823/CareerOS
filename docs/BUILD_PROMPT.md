# CareerOS FINAL Build Prompt (Claude Code, deploy-first, single run)

> Use in Claude Code, in an empty repo, not in claude.ai chat. Save this file as `docs/BUILD_PROMPT.md`, create a `CLAUDE.md` containing only: "Read docs/BUILD_PROMPT.md and docs/PROGRESS.md before any work. Obey them.", then paste the Start message at the bottom. This file replaces every earlier CareerOS prompt. Do not combine it with other prompts.

## 1. Mission

Build **CareerOS**, a career intelligence web app that answers one question from evidence: **"What should I do next, and why?"**

The user adds proof (projects, work, certifications, courses). A deterministic engine turns it into skill levels, a role gap analysis, a Career Intelligence Score and a ranked next action. Every number can be opened to show exactly how it was computed.

Positioning (use sparingly, never as hero text): LinkedIn is built for professional networking. CareerOS is built for professional evolution.

### 1.1 Priorities, in order

1. The site is deployable at the end of every slice. `main` always builds.
2. The public site and the live demo work with zero environment variables.
3. Nothing is fake, implied, or unverified. Honesty beats polish.
4. It looks and reads like a hand-designed product, never like generated output.
5. Breadth of features, only after 1 to 4 hold.

A smaller verified product beats a larger unverified one. You have one run. Spend output on code and tests, not on long documents.

### 1.2 Definition of "deployable" (all verified by commands you actually ran)

1. `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass with **no env vars set**.
2. Marketing pages, `/demo`, `/privacy`, `/terms` work with no database and no secrets.
3. With `DATABASE_URL` set: `pnpm db:migrate` and `pnpm db:seed` work on a fresh empty PostgreSQL database.
4. `GET /api/health` returns 200 `{status, engineVersion, db}` where `db` is `ok`, `error` or `not_configured`.
5. A new user can register, sign in, onboard, edit evidence, see scores recompute, complete an action, export their data, delete their account, and sign out. Data persists in PostgreSQL.
6. Cross-user isolation tests pass (user A can never read or write user B's data).
7. `pnpm check:banned` passes (section 2 enforcement).
8. `docs/DEPLOY.md` lets a developer deploy to Vercel plus Neon or Supabase in under 15 minutes, listing every env var.

Anything you cannot run is reported **NOT RUN**, never PASS. A check that ran and failed is **FAIL** and blocks the next slice. A check that cannot be executed in this environment (for example a browser is not installed) is **NOT RUN**, is reported, and does not block progress.

### 1.3 Launch gate (the site is NOT launched until all of these are true)

Some are owner actions you cannot perform. Build everything that supports them, then list the remaining ones under **USER ACTION REQUIRED** in the final report. Never claim the site is launched.

- A custom domain is connected in Vercel and `NEXT_PUBLIC_SITE_URL` is set to it.
- A favicon is present and renders in the browser tab (you build this).
- No "made with AI" or generator tag exists anywhere in markup, metadata, headers or visible text (you remove it, the script enforces it).
- A Privacy Policy page and a Terms and Conditions page exist, are linked from the footer, and match what the app really does (you build these).
- `pnpm prelaunch` passes (section 13). Until a custom domain is configured it must fail, and that is correct.

Until the custom domain is set, the site must send `X-Robots-Tag: noindex` and serve a `robots.txt` that disallows everything, so an unlaunched preview is never indexed.

## 2. Non-negotiable brand rules

These come from the owner. They are requirements, not suggestions. `scripts/check-banned.mjs` enforces what can be machine-checked, and `pnpm verify` runs it.

**Never:**
- Purple, violet, fuchsia or indigo anywhere. No gradients of any kind (CSS, SVG, Tailwind `from-`/`to-`/`via-`).
- Pill-shaped buttons or chips. No `rounded-full` on any interactive element. Button radius is 6px.
- Fake reviews, testimonials, logos of "customers", fake metrics, fake user counts, fake counters, "trusted by", ratings, awards.
- Vague hero text. The hero states concretely what the product does.
- Emoji, or emoji used as icons. Icons are Lucide SVG only.
- The em dash (U+2014) and en dash (U+2013) in any file under `src/` or `public/`. Use a comma, colon, full stop or the word "to".
- Over-the-top scroll animation. No scroll-triggered animation at all, no parallax, no scroll-jacking, no `IntersectionObserver` reveals.
- Cursor effects. No custom cursors, trails, spotlights or `mousemove` or `pointermove` listeners.
- Photographs or stock images or AI generated images. No raster images in `public/` except the generated favicon and app icon files. Visuals are typography, SVG diagrams, and real product UI.
- AI slop copy (section 11).
- Any visible "Made with", "Built with", "Powered by" or "Generated by" tag, or a `generator` meta tag.

**Always:** a custom favicon, a privacy policy, a terms page, honest labels on sample data, a working keyboard path for everything.

## 3. Stack (fixed; do not change mid-build)

Next.js (current stable, App Router) with React and TypeScript (`strict`, `noUncheckedIndexedAccess`). Tailwind CSS. `lucide-react`. Zod. Prisma with PostgreSQL. Auth.js (`next-auth`) with the Credentials provider (email and password via `bcryptjs`, cost 12) and JWT sessions; pin the exact version that works with the installed Next.js and verify it by running. Vitest with `fast-check`. Playwright with `@axe-core/playwright`. Fonts: the `geist` package (Geist Sans and Geist Mono, self-hosted). `pnpm`; commit `pnpm-lock.yaml`; pin versions; `.env.example` with no secrets.

Deliberately not used: Framer Motion, Recharts, any 3D library except `three` and `@react-three/fiber` (allowed only for the landing hero in `src/components/site/Hero3D.tsx`, lazy loaded, with a static SVG fallback and no cursor or scroll effects), any analytics or tracking script, any third-party runtime script. Charts are small custom SVG components (radar, bars, sparkline, evidence graph), each with a text or table equivalent.

`package.json` scripts: `dev`, `build` (`next build`), `vercel-build` (`prisma generate && next build`, no migration), `lint`, `typecheck`, `test`, `test:e2e`, `check:banned`, `verify` (lint, typecheck, test, check:banned, build), `db:migrate` (`prisma migrate deploy`), `db:seed`, `prelaunch`.

**Migrations never run inside the Vercel build.** They run as a separate, controlled step documented in `docs/DEPLOY.md`.

The build must succeed with no env vars: create the Prisma client lazily, and make every route that needs the database degrade to a clear "Accounts are not configured on this deployment" state instead of crashing.

Folders: `src/engine/` (pure), `src/data/` (taxonomy, roles, action catalog, seed), `src/server/` (auth, authorize, repositories, services, rate limit), `src/app/(marketing)`, `src/app/(app)`, `src/app/demo`, `src/app/api`, `src/components`, `src/config/site.ts`, `prisma/`, `scripts/`, `tests/`, `docs/`.

## 4. ENGINE_SPEC v2.1.0 (pinned; do not change constants)

`engineVersion = "2.1.0"`. Pure functions: no React, DOM, network, randomness, `Date.now()` or `new Date()` without an argument. Time is injected. Use one constant `DEMO_NOW = "2026-10-01"` for all seed data, demo calls and fixtures. The engine lives in `src/engine/` with no imports from outside it.

**Rounding:** keep full precision internally. Output via `round(x, d) = Math.round(x * 10^d) / 10^d`. Levels and subscores: 1 decimal. Career Score: integer. Confidence: 2 decimals. Gaps: 2 decimals.

**Evidence record:** `{id, skillId, type, strength 0..1, verification 'claimed'|'inferred'|'verified', occurredAt, source, supersedes?, isTombstone?}`. Types: `project | work | internship | certification | course | competitive | communication | other`.

**Active evidence** (the only evidence any score, gap, fit or ranking uses). Apply in this exact order:
1. Drop records with `occurredAt > now` (flag as future-dated).
2. **Supersession:** compute the set S of every `supersedes` value among the remaining records (ignore a record that supersedes its own id). Drop every record whose `id` is in S. This is simultaneous, not iterative, so a chain A, B supersedes A, C supersedes B keeps only C.
3. **Tombstones:** drop every record with `isTombstone = true`. A tombstone takes part in step 2 (it removes its target) and never contributes to any calculation.
4. **Deduplication ignores record `id`:** group by `skillId|type|source|occurredAt`; keep the record with the highest `strength x vw` (ties: lowest `id`).
Flag every dropped record and its reason in the explanation. Records outside the active set never affect any number.

**Constants**
- Verification weight `vw`: claimed 0.35, inferred 0.60, verified 1.00.
- Decay: `decay = max(0.25, 0.5 ^ (ageDays / 540))`, `ageDays = whole days (now - occurredAt)`.
- Contribution: `c = min(0.95, strength x vw x decay)`.

**Skill level (0 to 100):** `100 x (1 - product(1 - c_i))` over active evidence. No active evidence gives `null` (unknown, not 0).
**Skill confidence:** `min(1, sum(vw_i x decay_i) / 2)`; 0 with no evidence.
**Staleness:** days since newest active evidence; flagged stale above 365.

**Role gap:** `gap = max(0, required - level) x importance`, importance 0..1. A skill with no evidence counts as level 0 for the gap and is flagged "no evidence". Show requirement, evidence and unknowns.

**Seven subscores** (each `{value|null, drivers[], missingInputs[], confidence}`), value 0 to 100:

| Subscore | Weight | Definition |
|---|---|---|
| Technical Depth | 0.25 | importance-weighted mean level over role skills that have evidence (excluding DSA); null if none |
| Project Proof | 0.20 | noisy-OR (`100 x (1 - product(1 - c_i))`) over active `project` evidence; null if none |
| DSA | 0.15 | level of skill `dsa`; null if no evidence |
| Industry Readiness | 0.15 | noisy-OR over active `work`, `internship`, `certification` evidence; null if none |
| Communication | 0.10 | noisy-OR over active `communication` evidence; null if none |
| Profile Strength | 0.05 | 100 x (filled of 8 fields: headline, education, target role, at least 1 project, at least 1 experience, resume text, at least 5 evidenced skills, weekly hours) / 8 |
| Career Alignment | 0.10 | `100 x sum(importance x min(level, req)) / sum(importance x req)` over role skills; null if fewer than 3 role skills have evidence |

**Career Intelligence Score (CIS, 0 to 1000):** over non-null subscores only, `CIS = round(10 x sum(w x v) / sum(w))`; `confidence = round(sum(w_known), 2)`. If `confidence < 0.30` return the value with `displayable:false` and the UI shows "Not enough evidence". Never fill unknowns with zero.

**Coverage rule (must be shown in the UI):** because only measured subscores count, adding weak evidence to a previously unmeasured area can lower the CIS. `explainChange(before, after)` returns `changeNotes[]`, for example "Newly measured: Project Proof (10). The score is an average over measured areas, so it moved down while coverage rose from 0.45 to 0.65." Every before/after view (Next Action, What-If, Insights) displays these notes. Coverage (confidence) is always shown next to the CIS.

**Hypothetical and action evidence** always get a unique deterministic `id` and a distinct `source` (`whatif:<n>` or `action:<actionId>`), so deduplication never silently erases them.

**Action completion (anti-inflation):** each catalog action is completable once unless the catalog marks it `repeatable` with a cooldown. Completing it appends exactly one `inferred` record with id `ev_action_<actionId>` (or `ev_action_<actionId>_<n>` for repeatables), `occurredAt = now`, `source = action:<actionId>`. **Completion state is derived from the existence of that record** (single source of truth). Double clicks, double submits and re-renders must never create a second record. Completed actions leave the ranking. There is no undo (append-only); Reset Demo restores the demo.

**Best Next Action:** catalog action `{id, skillId, evidenceType, strength, effortHours, prereqSkills[]}` is eligible if all `prereqSkills` have level at least 30 and `effortHours <= weeklyHours x 2`. `delta = round(CIS_after - CIS_before, 2)` using hypothetical `inferred` evidence at `occurredAt = now` run through the same engine. Rank by `delta / effortHours`; ties: higher delta, then lower effort, then id ascending. Show the winner, one runner-up, and why the winner beats it. Always labelled **estimate**.

**What-If:** clone state, inject hypothetical evidence, recompute with the same engine. Low uses `strength x 0.6`, high uses `strength x 1.0`. Show before/after, assumptions, change notes and Reset. Never touches saved data without explicit confirmation.

**Momentum:** from stored snapshots only (`{at, cis, engineVersion}`); fewer than 2 shows "No trend yet". Completing an action appends a snapshot.

**Fairness:** name, location, school prestige and other protected attributes or proxies are never score inputs.

**Job Career Fit:** `fit = 100 x sum(importance x min(level, req)) / sum(importance x req)` over the job's required skills, with a per-skill breakdown. **Project Intelligence, Resume Signal, Interview Readiness:** transparent deterministic heuristics with per-factor breakdown, confidence and explanation, using the same constants where applicable. Never a fabricated "AI percentage".

**Verification honesty:** a user can only create `claimed` evidence. `inferred` is created only by completing an in-app action. `verified` exists only on seeded sample records. The UI never lets a user self-assign `verified`.

## 5. Test fixtures (exact; Vitest in `src/engine/__tests__/fixtures.test.ts`)

`now = 2026-10-01`. Every record has a distinct `source` and `id` unless stated, so deduplication never collapses records by accident. "Today" means `occurredAt = 2026-10-01`. A record "540 days old" is dated `2025-04-09`; "2160 days old" is dated `2020-11-01`. These values were checked by hand and by script.

| # | Input | Expected |
|---|---|---|
| F1 | one verified, strength 0.8, today | level **80.0**, confidence **0.50** |
| F2 | one verified, strength 0.8, 540 days old | level **40.0**, confidence **0.25** |
| F3 | claimed 0.6 today (source `s1`) + inferred 0.5 today (source `s2`) | level **44.7** |
| F4 | F3 plus a record identical in every field except `id` | level **44.7** (dedup ignores id) |
| F5 | F3 plus new `inferred` 0.6, source `s3`, `supersedes` = the claimed record's id | claimed dropped; level **55.2** |
| F6 | F1 plus a record dated 2027-01-01 | level **80.0** (future ignored, flagged) |
| F7 | one verified 0.8, 2160 days old | level **20.0** (decay floor 0.25) |
| F8 | required 70, level 44.7, importance 0.8 | gap **20.24** |
| F9 | subscores DSA 80, Technical Depth 60, Profile Strength 50, others null | CIS **656**, confidence **0.45**, displayable true |
| F10 | empty profile | every skill level null, CIS not displayable, no NaN anywhere |
| F11 | action A: delta 12, 8 h; action B: delta 9, 4 h; weekly 10 h | B ranks first (2.25 vs 1.50 per hour) |
| F12 | action C: delta 20, 30 h; weekly 10 h | C excluded (30 > 20) |
| F13 | shuffle evidence order | identical outputs (permutation invariance) |
| F14 | add one valid verified record to any skill | that skill level never decreases (monotonicity) |
| F15 | run What-If, then Reset | saved profile deep-equals original |
| F16 | complete one action three times rapidly | exactly one `ev_action_<id>` record; score changes once; action no longer ranked |
| F17 | run the full demo twice from Reset Demo with the same `DEMO_NOW` and `engineVersion` | identical levels, subscores, CIS, gaps and ranking |
| F18 | F3 plus a tombstone (`isTombstone`, strength 0, source `s4`) whose `supersedes` is the inferred record's id | inferred dropped, tombstone contributes nothing; level **21.0** |
| F19 | F9 subscores plus Project Proof 10 newly measured | CIS **485**, confidence **0.65**, `changeNotes` names "Project Proof" as newly measured |
| F20 | claimed 0.6 (A); inferred 0.5 superseding A (B); inferred 0.6 superseding B (C) | only C active; level **36.0** |

The expected values above were recomputed independently and are correct. If your implementation disagrees, the implementation is wrong; do not edit a fixture. Report PASS or FAIL only from actual `pnpm test` runs.

## 6. Seed persona and emergent gaps

**Alex Carter** (fictional, labelled "Sample profile" everywhere it appears), a CS student targeting **Backend Software Engineer**. Skills: Java, Python, TypeScript, React, Node.js, PostgreSQL, Redis, Docker, AWS, DSA. Projects: WorkQueue (distributed job queue), Resume Analyzer, Realtime Collaboration Platform. Include education, one internship, certificates and 6 snapshots.

- Do not set any level or score directly. Java and DSA get several recent `verified` sample records. AWS, system design and cloud get few, old or claimed-only records, so those gaps emerge from the engine.
- At least two roles (Backend SWE, Full-Stack SWE) with different requirement and importance tables, so a role switch visibly changes gaps and ranking.
- Sample jobs use invented company names only. Never use real company names, logos or listings. Label the whole set "Sample jobs, not live listings".
- Seed lives in `src/data/seed.ts` (pure TypeScript), shared by the DB seed script and the demo sandbox.

## 7. Architecture and security rules

- **The engine is the single source of truth.** Scores, levels, gaps, fit and rankings are computed from evidence on read, server-side for accounts, in the browser for the demo. Store only `Snapshot` rows (`{userId, at, cis, engineVersion}`) as derived data. Never trust client-sent scores.
- **Evidence is append-only.** No UPDATE or DELETE on evidence rows through the app. Edit = append a record with `supersedes`. Delete = append a tombstone (`isTombstone = true`, strength 0, `supersedes` = target). Whole-account deletion removes all of a user's rows.
- **Action completion** uses the deterministic id with a unique constraint on `(userId, id)` and an insert that ignores conflicts, so concurrent requests cannot create two records. Return the existing state on conflict.
- **Demo sandbox:** `/demo` runs the same engine and the same components in the browser from `src/data/seed.ts`, in memory. No database, no network writes, labelled **Demo**, with a Reset Demo button (confirmation first). Components are presentational (state in, dispatch out); the demo and the signed-in app are two adapters over the same components and reducer.
- **Prisma models (minimum):** `User`, `Profile` (targetRole, weeklyHours, headline), `Evidence`, `Project`, `SavedJob`, `Application` (stage, notes, reminderAt), `Snapshot`, `ResumeVersion`, `SampleJob`, `RateLimit`. Every user-owned table has `userId` with an index.
- **Authorization:** one `authorize(actor, action, resource)` function, deny by default. Every server action and route handler calls `requireSession()` then `authorize`. Validate all input with Zod. No raw SQL with user input.
- **Rate limiting:** Postgres-backed fixed window (`RateLimit` table, atomic upsert) for sign-in, registration and all mutations. Do not use in-memory limiting in production, because serverless instances do not share memory. If there is no database, accounts are off, so no limiter is needed.
- **Security baseline:** secure httpOnly cookies, same-origin mutations, password minimum 10 characters, generic sign-in error messages, security headers and a strict CSP in `next.config` (no inline script except Next's nonce mechanism), no secrets in client bundles or logs, pasted resume text treated as untrusted data and never rendered as HTML.
- **Account rights:** Settings page with "Export my data" (JSON download of everything the user owns) and "Delete my account" (typed confirmation, removes all rows, signs out). The privacy policy relies on these, so they must work.
- **No analytics, no tracking, no third-party scripts.** The only cookie is the session cookie, set after sign-in. Therefore no cookie banner is needed, and the privacy policy says so.
- **Uploads deferred.** Resume is pasted text only; say so in the UI. Do not fake PDF parsing. No fake sync with GitHub or LinkedIn; do not mention integrations that do not exist.
- **NOVA:** a deterministic rule-based assistant with at least 10 grounded intents (score, gaps, next action, why-not-X, role comparison, job fit, resume, weekly plan, what-if, staleness). It quotes engine output, invents no numbers, never changes data without a user confirmation, and is labelled "Rule-based assistant". Not a language model.
- **Known gaps to state honestly in docs (do not fake):** no email verification and no password reset in this version.

## 8. Build order (deploy-first vertical slices; commit after each; never expand past a failing gate)

Every slice ends with `pnpm verify` green and a commit. Hide any navigation item until its page works. No dead buttons.

**S0 Scaffold.** Repo, config, design tokens (section 10), `src/config/site.ts` (name, operator name, contact email, site URL, read from env with safe defaults), favicon and app icon (section 10.5), `scripts/check-banned.mjs`, `scripts/prelaunch.mjs`, `/api/health`, noindex and robots logic, `pnpm verify`. Gate: all scripts pass with no env vars.

**S1 Engine.** `src/engine`, taxonomy, roles, action catalog, seed, all 20 fixtures plus fast-check properties. Gate: 20 of 20 pass. Do not start UI until green.

**S2 Public site and demo. This is the first deployable release.** Landing page (section 10.3), the full core loop in `/demo` (Dashboard, Skills and Evidence, Role and Gaps, Next Action, What-If, Engine Checks that runs the fixtures live in the browser), `/privacy`, `/terms`, 404 and error pages, Open Graph image, sitemap, `docs/DEPLOY.md` (section 12). Gate: everything works with zero env vars, a Playwright smoke test passes. Tell the owner in `PROGRESS.md` that a first deploy is possible now.

**S3 Database, auth, accounts.** Prisma schema and migration, seed script, Auth.js credentials, `authorize`, repositories, rate limiter, Settings (export, delete), health check with db status. Gate: migrate and seed on a fresh DB; cross-user isolation tests pass; export and delete tested.

**S4 Signed-in core loop and onboarding.** The same screens as the demo, persisted per user, with loading, empty and error states. Onboarding (target role, skills, weekly hours, optional first project) genuinely changes the computed model. Gate: Playwright proves register, onboard, add evidence, complete action, see improvement, reload and persist, sign out.

**S5 Career OS and proof.** Seven-score breakdown with drivers and confidence (SVG radar plus table), Profile, Projects with project signal, Resume (pasted text, heuristic Resume Signal, version history).

**S6 Opportunities.** Sample job search, filter, sort; explainable Career Fit with the pinned formula; save job; application pipeline (move stages, notes, reminders); Roadmap and weekly plan.

**S7 NOVA, command palette (Ctrl or Cmd plus K), Insights** (real snapshots only; fewer than 2 shows "No trend yet").

**S8 Quality and release.** Accessibility (keyboard, focus rings, contrast, reduced motion, table equivalents), responsive at 375, 768 and 1440 (mobile bottom tabs, 44px targets), Playwright plus axe smoke tests, performance pass, security review, `README.md`, `docs/DEPLOY.md` final, `docs/LAUNCH_CHECKLIST.md`, `docs/PROGRESS.md`, run `pnpm prelaunch` and report honestly.

**Deferred (do not build or imply):** real LLM calls, file uploads, GitHub or LinkedIn sync, OAuth, live job feeds, email sending, password reset, payments, teams or institution mode, recruiter access, public proof pages, load tests.

## 9. Integrity rules

One reducer with derived selectors. All scores recompute from source data; never store duplicate computed scores. Validate ranges, dates, empty strings, duplicate ids and NaN. Every visible control works or is hidden or disabled with a stated reason. Adding or editing evidence updates skill, then score, then gaps, then next action. What-If stays isolated. NOVA never changes data silently. Number provenance: every number shown can be opened to see its inputs ("How this was calculated").

## 10. Design system (specific, so it does not look generated)

### 10.1 Principle
An instrument panel for career decisions: dense, exact, calm. Quality bar is the restraint of Linear, Vercel and Stripe docs, never a clone. The visual signature is the **calculation receipt**: any number can be expanded to show its formula, inputs and dropped records, set in monospace with tabular figures. The "wow" comes from craft and from the product being real and interactive on the first screen, not from effects.

### 10.2 Tokens (dark theme only; set `color-scheme: dark`). Contrast ratios below were computed.
- Background `#0A0B0D`, surface `#111317`, raised `#171A1F`, border `#2A2F38` (1px hairlines, no shadows).
- Text `#E8EAED` (16.3:1 on background), muted `#98A0AD` (7.5:1 on background, 6.6:1 on raised).
- Accent `#E8A33D` (amber, 9.1:1 on background); text on accent `#1A1203` (8.6:1). The accent is used for primary actions, focus rings, and the single most important figure on a screen.
- Positive `#5BBF8A`, negative `#EF7B73` (both above 6:1 on raised). Never rely on colour alone; pair with a label or icon.
- Radius: 6px on buttons, inputs and cards; 2px on tags. No pills, no circles on interactive controls.
- Type: Geist Sans for text, Geist Mono with tabular numerals for every number. H1 clamp 40 to 72px, weight 600, tracking -0.03em, line-height 1.02. Body 16px, line-height 1.6, max width 68ch. Small caps labels in Geist Mono 12px with 0.06em tracking.
- Layout: 12-column grid with deliberate asymmetry, 1px grid rules, generous vertical rhythm on an 8px scale. Vary density: sparse editorial sections next to dense data tables. Never a uniform grid of identical cards.
- Motion: the landing hero 3D scene may rotate on its own (frozen under `prefers-reduced-motion`); everywhere else only 120ms colour and border transitions on hover and focus, and numeric tweening (under 300ms) when a recompute changes a figure. No scroll or cursor effects. Honour `prefers-reduced-motion` by disabling the tween.

### 10.3 Landing page (concrete, no slogans)
- **Header:** wordmark, links (How scoring works, Demo, Privacy), Sign in. Primary button "Create account".
- **Hero, left:** H1 "Your next career move, calculated from your evidence." Below it: "CareerOS turns the projects, jobs and certificates you add into skill levels, compares them with the role you want, and ranks the one action that closes the most gap per hour of effort." Buttons: **Create account** (primary), **Open the demo** (secondary, goes to `/demo`).
- **Hero, right (the wow):** a live **engine panel** running the real engine in the browser on the sample profile, labelled "Sample profile, runs in your browser". It shows a short evidence list the visitor can change (strength slider, claimed/inferred toggle, remove), and beside it the Career Intelligence Score, coverage, top gap and the ranked next action, all recomputing instantly, with a "How this was calculated" receipt. It must be server-rendered with its initial state so it shows content before JavaScript loads.
- **Section "How the score works":** the real formulas and constants from section 4 in a clean table (verification weights, decay half-life 540 days, the seven subscores and weights). Transparency is the selling point.
- **Section "What you can do":** four product areas, each shown with the real UI component rendered live (not images): evidence and levels, role gaps, next action, what-if.
- **Section "What CareerOS does not do":** plain statements (no scraping, no live job feeds yet, resume is pasted text, assistant is rule-based, you cannot mark your own evidence as verified).
- **Evidence graph:** inline SVG, central "You" node linked to skills, proof, goal and gaps, keyboard focusable, hover or focus highlights connections, static fallback. No animation.
- **Closing call to action** and a footer with Privacy, Terms, Contact, and the site operator name.
- Forbidden on the page: customer logos, counters, testimonials, ratings, "trusted by", stock imagery, decorative blobs, gradients.

### 10.4 App shell
Left rail on desktop (text labels plus Lucide icons), bottom tab bar on mobile. Persistent **Demo** or account indicator. Focus-visible outlines in the accent colour on every control.

### 10.5 Favicon and icon
Create a distinctive mark as an SVG (a simple geometric monogram built from the letter C and a level bar, flat amber on `#0A0B0D`, no gradients). Provide `src/app/icon.svg`, a generated `src/app/apple-icon.png` and `src/app/favicon.ico` (generate them with a small script in `scripts/` using `sharp` for the PNG and `png-to-ico` for the ICO, both as dev dependencies), plus `opengraph-image.tsx` using `next/og` with text only. Verify they are served.

## 11. Copy rules (no slop)

- Every sentence states something the product actually does. If you cannot point to the code, delete the sentence.
- Concrete nouns and verbs. Sentence case headings. No exclamation marks.
- Banned words and phrases anywhere in copy: unlock, empower, supercharge, seamless, revolutionize, cutting-edge, game-changing, next-generation, "AI-powered" (the engine is deterministic; say what it does), "journey", "elevate", "10x", "in today's fast-paced world", "take your career to the next level", "trusted by", "join thousands".
- Do not describe rule-based features as AI. Do not imply integrations, verification, live data or users that do not exist.
- Error messages say what happened and what to do next. Empty states say what to add and why.

## 12. Legal pages and deploy docs

**`/privacy` and `/terms` are real pages, not placeholders**, written in plain language, with no em dashes, and consistent with what the app actually does. Pull the operator name, contact email and site URL from `src/config/site.ts` (env: `SITE_OPERATOR_NAME`, `CONTACT_EMAIL`, `NEXT_PUBLIC_SITE_URL`). Privacy must cover: what is collected (email, password hash, profile fields, evidence, projects, resume text, applications, snapshots), why, where it is stored (the hosting and database providers named in `DEPLOY.md`), that there are no analytics, ads or third-party trackers, the single session cookie, that data is never sold, how long data is kept, export and deletion rights and where to use them, security measures in plain terms, the fact that scores are computed estimates and not hiring decisions, children (state that the service is not intended for children under 16), how changes are announced, and contact. Terms must cover: acceptance, the account, acceptable use, user content ownership and the license needed to run the service, estimates are informational and not guarantees or professional advice, sample data is fictional, no warranty and limitation of liability, termination and account deletion, changes, governing law (read from config, default text asks the owner to set it) and contact. Add a "Last updated" date taken from a constant.

In `LAUNCH_CHECKLIST.md` state plainly that the owner must confirm operator name, contact email and governing law, and have the legal text reviewed by a qualified person before launch, since the text is a good-faith draft and not legal advice.

**`docs/DEPLOY.md`:** Vercel project setup; Neon or Supabase database; every env var (`DATABASE_URL`, `DIRECT_URL` if needed, `AUTH_SECRET`, `AUTH_URL` if needed, `NEXT_PUBLIC_SITE_URL`, `SITE_OPERATOR_NAME`, `CONTACT_EMAIL`); running `pnpm db:migrate` and `pnpm db:seed` once from a local shell against the production database; attaching the custom domain in Vercel and setting `NEXT_PUBLIC_SITE_URL`; verifying `/api/health`; rollback notes; an optional GitHub Action that runs migrations on release.

## 13. Scripts

**`scripts/check-banned.mjs`** scans `src/**` and `public/**` (excluding its own file and test fixtures that must contain forbidden strings, which it lists explicitly) and exits non-zero with file and line on any hit:
- U+2014 or U+2013.
- Any `\p{Extended_Pictographic}` character.
- `rounded-full`; `gradient`, `from-`, `via-`, `to-` as Tailwind or CSS gradient usage.
- Tailwind colour classes containing purple, violet, fuchsia or indigo; and any hex colour literal whose HSL hue is between 255 and 330 with saturation above 0.15.
- `mousemove`, `pointermove`, `IntersectionObserver`, `scroll-timeline`, `window.scrollY`.
- Raster images in `public/` and `src/` (jpg, jpeg, webp, avif, gif, and png except `apple-icon.png`); remote image URLs.
- `generator` meta, and the pattern `(made|built|generated|powered) (with|by) (ai|claude|anthropic|chatgpt|openai|v0|lovable|bolt|cursor)`, case-insensitive.
- The banned copy phrases in section 11, and "lorem ipsum", "testimonial", "trusted by".

**`scripts/prelaunch.mjs`** prints PASS or FAIL per item and exits non-zero on any FAIL: favicon, icon and OG image files exist; `/privacy` and `/terms` routes exist and are linked in the footer; `check:banned` passes; `SITE_OPERATOR_NAME` and `CONTACT_EMAIL` are set; `NEXT_PUBLIC_SITE_URL` is set to a host that is not localhost and does not end in `.vercel.app`; `AUTH_SECRET` and `DATABASE_URL` are set when run for production. Expected to FAIL on a fresh checkout. Reports "USER ACTION REQUIRED" for each failing owner step, including connecting the domain.

## 14. Execution protocol

1. Read this file fully. Reply with at most 10 lines of build order, then start S0 immediately. No approval gates.
2. One slice at a time. After each slice run `pnpm verify`, fix until green, then `git commit` with a short message. Use quiet reporters (`vitest --reporter=dot`) to save context. Report real results only.
3. Targeted edits only. Never rewrite working files. Never change the stack or the engine constants. Never edit a fixture to make it pass.
4. Maintain `docs/PROGRESS.md`: implemented paths, command results (PASS, FAIL, NOT RUN), decisions, known issues, exact next step. Update after each slice.
5. If context runs low, finish the current slice cleanly, update `PROGRESS.md`, commit and stop. Resume rule: read `PROGRESS.md` and `git log`, then continue from the next slice.
6. Do not write documents beyond `README.md`, `docs/DEPLOY.md`, `docs/LAUNCH_CHECKLIST.md` and `docs/PROGRESS.md`.
7. Make no mistakes: before reporting any slice done, re-read the section 2 rules and run `pnpm check:banned`; open the built pages in Playwright and check they render without console errors; never report a check you did not run.

## 15. Final report (when done or stopped)

List slices completed; each section 1.2 criterion as PASS, FAIL or NOT RUN; each section 1.3 launch gate item as DONE or USER ACTION REQUIRED; env vars required; exact deploy steps; known gaps (including no email verification or password reset). Be honest about everything not verified. Do not say the site is launched.

---

## Start message (paste into Claude Code)

Read `docs/BUILD_PROMPT.md` and execute it. Give me at most 10 lines of build order, then start S0 now and keep going slice by slice, running `pnpm verify` and committing after each. Do not ask for approval. Update `docs/PROGRESS.md` as you go. Follow the brand rules in section 2 exactly.

## Resume message (after any stop)

Continue the CareerOS build. Read `docs/BUILD_PROMPT.md`, `docs/PROGRESS.md` and `git log`. Do not restart or rewrite working code. Re-run `pnpm verify`, fix any failure first, then implement the next incomplete slice. Report only commands you actually ran.
