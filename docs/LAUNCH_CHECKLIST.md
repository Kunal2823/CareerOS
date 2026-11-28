# Launch checklist

The site is **not launched** until every item below is done and `pnpm prelaunch` passes with production values exported.

## Owner actions

- [ ] Create the Neon or Supabase database and set `DATABASE_URL` in Vercel.
- [ ] Generate and set `AUTH_SECRET` (`openssl rand -base64 32`).
- [ ] Run `pnpm db:migrate` and `pnpm db:seed` once against production (docs/DEPLOY.md step 4).
- [ ] Connect a custom domain in Vercel and set `NEXT_PUBLIC_SITE_URL` to it. Until then every response is `noindex` and `robots.txt` disallows all, which is intended.
- [ ] Confirm the operator name and set `SITE_OPERATOR_NAME`.
- [ ] Confirm a monitored contact address and set `CONTACT_EMAIL`.
- [ ] Decide the governing law and courts and set `GOVERNING_LAW`.
- [ ] **Have the privacy policy and terms reviewed by a qualified person.** They are a good-faith draft written to match what the software does, not legal advice. Check them against the laws that apply to you and your users (for example India's DPDP Act, GDPR if you serve EU users).
- [ ] Confirm the hosting and database regions named to users are accurate.
- [ ] Redeploy after setting the variables, then check `/api/health` returns `db: ok`.
- [ ] Register a test account, run the loop, export, delete it.

## Already built and checked by the build

- [x] Favicon (`favicon.ico`, `icon.svg`, `apple-icon.png`) and a text-only Open Graph image.
- [x] No generator meta tag, no `X-Powered-By` header, no "made with" text (`pnpm check:banned`, smoke test).
- [x] `/privacy` and `/terms` exist and are linked from the footer.
- [x] No analytics, trackers or third-party scripts. Only the Auth.js cookies after sign-in.
- [x] Export my data and Delete my account work (Playwright account test).

## Run the gate

```bash
export DATABASE_URL=... AUTH_SECRET=... NEXT_PUBLIC_SITE_URL=https://your-domain SITE_OPERATOR_NAME=... CONTACT_EMAIL=... GOVERNING_LAW=...
pnpm prelaunch
```
