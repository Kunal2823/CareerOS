# Progress

Results are from commands actually run. NOT RUN means not executed.

## Slices
- S0 Scaffold: done. `pnpm verify` PASS with no env vars.
- S1 Engine: done. 20 of 20 fixtures PASS, plus fast-check properties.
- S2 Public site and demo: done. Landing (live engine panel, scoring tables, live areas, evidence graph), /how-scoring-works, /demo (overview, skills and evidence, role and gaps, next action, what-if, engine checks), /privacy, /terms, 404, error pages, OG image, sitemap, robots, docs/DEPLOY.md. `pnpm verify` PASS with no env vars; `pnpm test:e2e` 14 of 14 PASS (axe wcag2a/aa on every public page, no console errors).
  **A first deploy is possible now**: follow docs/DEPLOY.md steps 3 and 6 with no env vars. Accounts show "not configured" until S3.
- S3 Database, auth, accounts: done. Prisma schema plus 2 migrations (init; trigger that makes Evidence rows append-only), `prisma/seed.ts` (sample jobs, idempotent), Auth.js v4 credentials (bcrypt 12, JWT), `authorize()` deny-by-default, Postgres fixed-window rate limiter (hashed keys), repositories, Settings export and delete. `pnpm db:migrate` and `pnpm db:seed` PASS on a fresh empty PostgreSQL 14 database (seed run twice). Integration tests 13 of 13 PASS against PostgreSQL (`TEST_DATABASE_URL=... pnpm test`): cross-user isolation, append-only, concurrent action completion (5 parallel requests, 1 record, 1 snapshot), export scope, account deletion, rate limit. `/api/health` returned `db: ok` with a database and `not_configured` without.
- S4 Signed-in core loop and onboarding: done. Same views as the demo through the same reducer; the server persists the reducer's diff. Onboarding issues ordinary commands with a live engine preview. Playwright `tests/e2e/accounts.spec.ts` 2 of 2 PASS (register, onboard, add evidence, complete action with a double click, score changes, reload persists, export JSON checked, delete account, deleted account cannot sign in, sign out). S3 and S4 were committed together because onboarding and the server actions depend on each other.
- S5 Career OS and proof: done. Score breakdown (SVG radar plus equivalent table with drivers, missing inputs, confidence, formula), interview readiness heuristic, Profile (Profile Strength checklist), Projects (project signal heuristic with factor receipt), Resume (pasted text, live Resume Signal, version history). Project links restricted to http and https.
- S6 Opportunities: done. Sample jobs (search, level and remote filters, saved filter, sort by fit or date, Career Fit with per-skill receipt using the pinned formula, save), applications pipeline (five stages, notes, reminder dates, remove), roadmap and this week's plan (greedy re-ranking simulation, estimate only, never saved).
- S7 NOVA, command palette, Insights: done. NOVA has 13 rule-based intents (score, gaps, next, why-not, role comparison, job fit, resume, weekly plan, what-if, staleness, verification, momentum, help), quotes engine output only and is read-only (unit tested: no NaN, state unchanged). Ctrl or Cmd plus K palette with keyboard navigation and ask-NOVA. Insights from stored snapshots only (fewer than 2 shows "No trend yet"). Playwright smoke suite 27 of 27 PASS without env vars.
- S8 Quality and release: done. 44px touch targets under 768px, visible focus on every control including the onboarding role cards, reduced motion disables the number tween and transitions, axe wcag2a/aa clean on 22 public pages and 3 signed-in pages, no horizontal scroll at 375 or 1440 (checked by script), no AUTH_SECRET or database URL in `.next/static`, README, DEPLOY, LAUNCH_CHECKLIST.

## Usability redesign
Roadmap: docs/IMPROVEMENT_CHECKLIST.md (owner's list). One phase at a time.

### Phase 1: navigation and Home (edited, not yet seen in a browser)
- Sidebar is five destinations (Home, My proof, My goal, Plan, Ask NOVA) plus a collapsed Advanced section. Routes are unchanged. Each group shows a tab strip so the old pages stay one click away. `src/components/career/nav.ts` holds GROUPS; `AppShell.tsx` renders them.
- Home (`views/Dashboard.tsx`): next step is the hero with one Start button, plain-language time and impact, runner-up, job readiness secondary, progress as one sentence. Subscores are under "See breakdown", the formula under "Why this score?". "stale" reads "Needs a refresh" on Home only.
- `src/lib/career/plain.ts`: presentation wording only. Readiness bands are labels chosen for display, not engine output; confirm the thresholds in Phase 2.
- Engine, formulas, ranking and the 0 to 1000 score are untouched.
- Tests: new unit tests for groups and plain wording; e2e specs now use the Home, Plan and Ask NOVA links and `data-testid="readiness"`.
- Brand rule found: `check:banned` bans any copy containing "unlock", so the checklist's "Unlocks later" label must be worded differently in Phase 5 (for example "Available later").

| Check (Phase 1) | Result |
|---|---|
| `pnpm check:banned` | PASS |
| `pnpm lint` | PASS |
| `pnpm test` (no database) | PASS, 51 passed, 13 skipped by design |
| `pnpm typecheck` | PASS for all changed files. In the editing sandbox only `src/server/repo.ts` errored, because the Prisma client could not be generated there (no network). Re-run locally. |
| `pnpm build` | NOT RUN |
| `pnpm test:e2e` | NOT RUN (browsers unavailable in the editing sandbox) |
| Visual check, mobile layout, keyboard pass | NOT RUN |

## Final command results (2026-10-22)

| Check | Result |
|---|---|
| `pnpm install` | PASS |
| `pnpm verify` (lint, typecheck, test, check:banned, build), no env vars | PASS (44 tests pass, 13 database tests skipped by design) |
| `pnpm test` with `TEST_DATABASE_URL` (PostgreSQL 14) | PASS, 57 of 57 |
| `pnpm test:e2e`, no env vars | PASS, 28 of 28, 2 account tests skipped |
| `pnpm test:e2e` with database and `E2E_ACCOUNTS=1` | PASS, 30 of 30 |
| `pnpm db:migrate` and `pnpm db:seed` on a fresh empty database | PASS |
| `GET /api/health` | PASS: `db: not_configured` without a database, `db: ok` with one |
| `pnpm check:banned` | PASS |
| `pnpm prelaunch`, fresh checkout | FAIL as intended: owner values missing (see LAUNCH_CHECKLIST) |
| `pnpm prelaunch` with every value set to a test value | PASS |
| Deploy to Vercel, Neon or Supabase | NOT RUN (needs the owner's accounts) |
| Responsive check at 768px | NOT RUN as a screenshot; layout uses the md breakpoint, checked at 375 and 1440 |

## Known issues
- No email verification, no password reset (stated in README, sign-in page and terms).
- Account dates use the server's UTC date, so near midnight a record can be dated a day off local time.
- If onboarding fails partway (for example on a dropped connection), the commands already saved stay saved; retrying adds them again.

## Decisions
- Next.js 16.4.2, React 19.2, next-auth 4.24.15 (Credentials, JWT), Prisma 6.19.3, Tailwind 4.3.3, Vitest 5, Playwright 1.64.1.
- Prisma 6 kept over the 8.x release candidate: stable, no driver adapter needed.
- CSP uses a per-request nonce from `src/proxy.ts`; the root layout reads headers so every page renders per request.
- Local secrets live in `.env.dev` (git-ignored, not auto-loaded by Next) so `pnpm verify` really runs with no env vars.
- Sample jobs are read from `src/data/jobs.ts` by both demo and accounts; `pnpm db:seed` mirrors them into the `SampleJob` table.
- Seed snapshots are computed by the engine at six past dates, not typed in.

## Next step
All slices are done. Remaining work is owner action: docs/LAUNCH_CHECKLIST.md.
