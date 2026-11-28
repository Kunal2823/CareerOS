import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";

// Needs a server started with DATABASE_URL and AUTH_SECRET. Skipped otherwise.
test.skip(!process.env.E2E_ACCOUNTS, "set E2E_ACCOUNTS=1 with DATABASE_URL and AUTH_SECRET to run");

test("register, onboard, add evidence, complete action, persist, export, delete", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const email = `e2e-${Date.now()}@example.test`;

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password, at least 10 characters").fill("a long enough password");
  await page.getByLabel("Repeat password").fill("a long enough password");
  await page.getByRole("button", { name: "Create account" }).click();

  await page.waitForURL("**/onboarding");
  await page.getByLabel("Name to show").fill("Test User");
  await page.getByText("Full-Stack Software Engineer").click();
  const preview = page.getByRole("complementary", { name: "Live preview" });
  await expect(preview).toContainText("Not enough evidence");
  for (const s of ["TypeScript", "React", "Node.js", "PostgreSQL"]) await page.getByRole("checkbox", { name: s }).check();
  await expect(preview).not.toContainText("Not enough evidence");
  await page.getByRole("button", { name: "Save and open my overview" }).click();

  await page.waitForURL(/\/app$/);
  await expect(page.getByText("YOUR ACCOUNT").first()).toBeVisible();
  for (const p of ["/app", "/app/skills", "/app/settings"]) {
    await page.goto(p);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations.map((v) => `${p} ${v.id}`)).toEqual([]);
  }
  await page.goto("/app");
  const score = page.locator("p.text-6xl").first();
  const start = await score.innerText();

  await page.goto("/app/skills");
  await page.getByRole("button", { name: "Add evidence" }).first().click();
  await page.getByLabel("Title").fill("Booking app in production");
  await page.getByLabel("Skill", { exact: true }).selectOption("react");
  await page.getByRole("button", { name: "Add evidence" }).last().click();
  await expect(page.getByText("Booking app in production", { exact: true })).toBeVisible();

  await page.goto("/app/next");
  const done = page.getByRole("button", { name: "Mark as done" });
  await done.dblclick();
  await expect(page.getByRole("heading", { name: "Completed" })).toBeVisible();

  await page.goto("/app");
  await expect(score).not.toHaveText(start);
  const after = await score.innerText();
  await page.reload();
  await expect(score).toHaveText(after);

  await page.goto("/app/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Export my data" }).click();
  const file = await (await download).path();
  const json = JSON.parse(readFileSync(file, "utf8"));
  expect(json.account.email).toBe(email);
  expect(json.account.evidence.some((e: { title: string }) => e.title === "Booking app in production")).toBe(true);
  expect(json.account.evidence.filter((e: { id: string }) => e.id.startsWith("ev_action_"))).toHaveLength(1);
  expect(json.account.snapshots).toHaveLength(1);

  await page.getByLabel('Type "delete my account" to confirm').fill("delete my account");
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await page.goto("/app");
  await page.waitForURL("**/sign-in");

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a long enough password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password do not match an account.")).toBeVisible();
  expect(errors.filter((e) => !e.includes("401"))).toEqual([]);
});

test("signs out", async ({ page }) => {
  const email = `e2e-out-${Date.now()}@example.test`;
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password, at least 10 characters").fill("a long enough password");
  await page.getByLabel("Repeat password").fill("a long enough password");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/onboarding");
  await page.getByRole("button", { name: "Save and open my overview" }).click();
  await page.waitForURL(/\/app$/);
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL((u) => u.pathname === "/");
  await page.goto("/app");
  await page.waitForURL("**/sign-in");
});
