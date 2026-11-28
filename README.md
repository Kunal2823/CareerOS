# CareerOS

A career intelligence web app that answers one question from evidence: what should I do next, and why?

Users add proof (projects, work, certifications, courses). A deterministic engine (`src/engine`, version 2.1.0) turns it into skill levels, role gaps, a Career Intelligence Score with coverage, and a ranked next action. Every number can be expanded to show its formula and inputs.

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000, public site and /demo work with no env vars
```

Accounts need PostgreSQL:

```bash
cp .env.example .env.local   # set DATABASE_URL and AUTH_SECRET
pnpm db:migrate && pnpm db:seed
pnpm dev
```

## Scripts

| Script | What it does |
|---|---|
| `pnpm verify` | lint, typecheck, unit tests, `check:banned`, build. Passes with no env vars. |
| `pnpm test` | Vitest: 20 engine fixtures, fast-check properties, reducer, NOVA, plan, scanner. Integration tests run when `TEST_DATABASE_URL` points at a disposable database. |
| `pnpm test:e2e` | Playwright smoke and axe tests against `pnpm start`. Set `E2E_ACCOUNTS=1` with a database to run the account flow. Build first. |
| `pnpm check:banned` | Enforces the brand rules in `src/` and `public/` (dashes, emoji, gradients, banned colours, pills, cursor and scroll effects, raster images, generator tags, banned copy). |
| `pnpm db:migrate` / `pnpm db:seed` | `prisma migrate deploy` / sample jobs. Never run during the Vercel build. |
| `pnpm prelaunch` | Launch gate. Fails until the owner sets the domain, operator name, contact email, governing law and secrets. |
| `pnpm icons` | Regenerates `apple-icon.png` and `favicon.ico` from `src/app/icon.svg`. |

## Layout

- `src/engine/` pure engine, no imports from outside it, time injected.
- `src/data/` taxonomy, roles, action catalog, sample jobs, the fictional Alex Carter seed, in-browser engine checks.
- `src/lib/career/` the one reducer (commands validated with Zod), onboarding, roadmap, NOVA.
- `src/components/career/` presentational views shared by `/demo` (in memory) and `/app` (server actions persist the reducer's diff).
- `src/server/` Auth.js credentials, `authorize`, Postgres rate limiter, repositories, career service.
- `prisma/` schema, migrations (including an append-only trigger on evidence), seed.

## Known gaps in this version

- No email verification and no password reset.
- No file upload: resume is pasted text. No GitHub or LinkedIn sync. No live job feeds: jobs are fictional samples.
- NOVA is rule-based, not a language model.
- Scores are estimates from user-entered evidence, not assessments.

Deployment: [docs/DEPLOY.md](docs/DEPLOY.md). Launch steps: [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md). Status: [docs/PROGRESS.md](docs/PROGRESS.md).
