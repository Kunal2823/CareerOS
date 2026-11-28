#!/usr/bin/env node
// Launch gate (BUILD_PROMPT section 1.3 and 13). Expected to FAIL until the owner configures the domain and identity.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const results = [];
const check = (name, ok, action) => results.push({ name, ok: !!ok, action });
const env = (k) => (process.env[k] ?? "").trim();

check("favicon.ico exists", existsSync("src/app/favicon.ico"));
check("icon.svg exists", existsSync("src/app/icon.svg"));
check("apple-icon.png exists", existsSync("src/app/apple-icon.png"));
check("Open Graph image route exists", existsSync("src/app/opengraph-image.tsx"));
check("/privacy route exists", existsSync("src/app/(marketing)/privacy/page.tsx"));
check("/terms route exists", existsSync("src/app/(marketing)/terms/page.tsx"));

const footer = readdirSync("src/components", { recursive: true })
  .map(String)
  .filter((f) => /\.tsx$/.test(f))
  .map((f) => readFileSync(`src/components/${f}`, "utf8"))
  .map((src) => {
    const i = src.indexOf("function SiteFooter");
    return i === -1 ? "" : src.slice(i);
  })
  .join("\n");
check("footer links /privacy and /terms", footer.includes('"/privacy"') && footer.includes('"/terms"'));

const banned = spawnSync("node", ["scripts/check-banned.mjs"], { encoding: "utf8" });
check("check:banned passes", banned.status === 0);

check("SITE_OPERATOR_NAME is set", env("SITE_OPERATOR_NAME"), "Set SITE_OPERATOR_NAME to the legal name of the person or company running the site.");
check("CONTACT_EMAIL is set", env("CONTACT_EMAIL"), "Set CONTACT_EMAIL to a monitored address.");
let siteOk = false;
try {
  const host = new URL(env("NEXT_PUBLIC_SITE_URL")).hostname;
  siteOk = host && host !== "localhost" && host !== "127.0.0.1" && !host.endsWith(".vercel.app");
} catch {}
check("NEXT_PUBLIC_SITE_URL is a custom domain", siteOk, "Connect a custom domain in Vercel and set NEXT_PUBLIC_SITE_URL to it (https://your-domain).");
check("AUTH_SECRET is set", env("AUTH_SECRET"), "Generate one with `openssl rand -base64 32` and set AUTH_SECRET in Vercel.");
check("DATABASE_URL is set", env("DATABASE_URL"), "Create a Neon or Supabase database and set DATABASE_URL.");
check("GOVERNING_LAW is set", env("GOVERNING_LAW"), "Set GOVERNING_LAW (for example: the laws of India, courts of Pune) after legal review.");

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}`);
const failing = results.filter((r) => !r.ok);
const owner = failing.filter((r) => r.action);
if (owner.length) {
  console.log("\nUSER ACTION REQUIRED");
  for (const r of owner) console.log(`- ${r.action}`);
}
if (failing.length) {
  console.log(`\nprelaunch FAIL (${failing.length} item(s)). The site is not ready to launch.`);
  process.exit(1);
}
console.log("\nprelaunch PASS");
