# Deploying CareerOS

Target: Vercel for the app, Neon or Supabase for PostgreSQL. About 15 minutes.

The public site, `/demo`, `/privacy` and `/terms` work with **no environment variables**. You can deploy that first and add the database later. Without `DATABASE_URL` and `AUTH_SECRET`, the sign-in and register pages show "Accounts are not configured on this deployment".

## 1. Environment variables

| Variable | Required for | Example | Notes |
|---|---|---|---|
| `DATABASE_URL` | accounts | `postgresql://user:pass@host/db?sslmode=require` | Neon: use the pooled URL in Vercel and the direct URL when you run migrations. Supabase: use the pooler URL on port 6543 with `?pgbouncer=true` in Vercel, and the direct URL on port 5432 for migrations. |
| `AUTH_SECRET` | accounts | output of `openssl rand -base64 32` | Signs session tokens. Changing it signs everyone out. |
| `AUTH_URL` | only if sign-in redirects break | `https://your-domain` | Vercel normally infers this. |
| `NEXT_PUBLIC_SITE_URL` | launch | `https://your-domain` | Until this is a custom domain, every response sends `X-Robots-Tag: noindex` and `robots.txt` disallows everything. Changing it needs a redeploy. |
| `SITE_OPERATOR_NAME` | launch | `Your Name` or `Your Company Ltd` | Shown in the footer, privacy policy and terms. |
| `CONTACT_EMAIL` | launch | `hello@your-domain` | Shown in the privacy policy and terms. |
| `GOVERNING_LAW` | launch | `the laws of India, with the courts of Pune having jurisdiction` | Used in the terms. Have it reviewed. |

There is no `DIRECT_URL`: Prisma uses `DATABASE_URL` only. Point it at the direct connection when you run migrations from your shell (step 4).

## 2. Database

**Neon:** create a project, pick a region close to your Vercel region, copy both connection strings (pooled and direct) from the dashboard.

**Supabase:** create a project, then Project Settings, Database, Connection string. Copy the transaction pooler string (port 6543) and the direct string (port 5432).

## 3. Vercel project

1. Push this repository to GitHub and import it in Vercel ("Add New", "Project").
2. Framework preset: Next.js. Install command: `pnpm install`. Build command: `pnpm vercel-build` (runs `prisma generate && next build`; it never runs migrations). Output: default.
3. Add the variables from step 1 under Settings, Environment Variables, for Production (and Preview if you want accounts on previews).
4. Deploy.

## 4. Migrate and seed, once, from your machine

Migrations are a separate, deliberate step. They never run inside the Vercel build.

```bash
pnpm install
DATABASE_URL="<direct connection string>" pnpm db:migrate   # prisma migrate deploy
DATABASE_URL="<direct connection string>" pnpm db:seed      # sample jobs only, idempotent
```

The seed writes the fictional sample job listings. It creates no users.

## 5. Custom domain

1. Vercel, Project, Settings, Domains: add your domain and set the DNS records it shows.
2. Set `NEXT_PUBLIC_SITE_URL=https://your-domain` and redeploy.
3. Check `https://your-domain/robots.txt` now allows crawling and the `X-Robots-Tag` header is gone.

## 6. Verify

```bash
curl -s https://your-domain/api/health
# {"status":"ok","engineVersion":"2.1.0","db":"ok"}
```

`db` is `ok`, `error` (check the URL and that migrations ran) or `not_configured` (no `DATABASE_URL`). Then register an account, add evidence, complete an action, export your data in Settings and delete the test account.

Locally, with the same variables exported, `pnpm prelaunch` lists anything still missing.

## Rollback

- App: Vercel, Deployments, pick the previous good deployment, "Promote to Production". Instant.
- Database: migrations are additive in this version. To undo one, restore the database from the provider's point-in-time backup (Neon branches or restore, Supabase backups), then promote the matching app deployment. Take a backup or branch before running `pnpm db:migrate` on production.

## Optional: run migrations on release with GitHub Actions

Create `.github/workflows/migrate.yml` and add a `DATABASE_URL_DIRECT` repository secret:

```yaml
name: migrate
on:
  release:
    types: [published]
jobs:
  migrate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm db:migrate
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL_DIRECT }}
```
