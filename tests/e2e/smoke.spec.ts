import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

const PUBLIC = ["/", "/how-scoring-works", "/privacy", "/terms", "/demo", "/demo/skills", "/demo/gaps", "/demo/next", "/demo/what-if", "/demo/checks", "/demo/scores", "/demo/projects", "/demo/resume", "/demo/profile", "/demo/jobs", "/demo/applications", "/demo/roadmap", "/demo/insights", "/demo/nova", "/sign-in", "/register"];

for (const path of PUBLIC) {
  test(`renders ${path} without console errors or axe violations`, async ({ page }) => {
    const errors = watchConsole(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("landing engine panel recomputes when evidence changes", async ({ page }) => {
  await page.goto("/");
  const panel = page.getByRole("region", { name: "Live engine on the sample profile" });
  const score = panel.locator("p.text-5xl");
  const before = await score.innerText();
  await panel.getByRole("button", { name: "Remove Technical communication evidence" }).click();
  await expect(score).not.toHaveText(before);
});

test("footer links privacy and terms; health and robots", async ({ page, request }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  await expect(footer.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: "ok", engineVersion: "2.1.0" });
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /");
  const head = await request.get("/");
  expect(head.headers()["x-robots-tag"]).toContain("noindex");
  expect(head.headers()["x-powered-by"]).toBeUndefined();
  expect(await page.locator('meta[name="generator"]').count()).toBe(0);
  for (const icon of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/opengraph-image"]) {
    expect((await request.get(icon)).status(), icon).toBe(200);
  }
});

test("demo core loop: add evidence, complete action, reset", async ({ page }) => {
  await page.goto("/demo");
  const score = page.locator("p.text-6xl").first();
  const start = await score.innerText();

  await page.goto("/demo/skills");
  await page.getByRole("button", { name: "Add evidence" }).first().click();
  await page.getByLabel("Title").fill("Deployed WorkQueue to AWS");
  await page.getByLabel("Skill", { exact: true }).selectOption("aws");
  await page.getByRole("button", { name: "Add evidence" }).last().click();
  await expect(page.getByText("Deployed WorkQueue to AWS", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Next action" }).first().click();
  const title = await page.locator("article h3").first().innerText();
  const done = page.getByRole("button", { name: "Mark as done" });
  await done.dblclick();
  await expect(page.getByRole("heading", { name: "Completed" })).toBeVisible();
  await expect(page.locator("li", { hasText: title })).toHaveCount(1);

  await page.getByRole("link", { name: "Overview" }).first().click();
  await expect(score).not.toHaveText(start);
  await page.getByRole("button", { name: "Reset Demo" }).click();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(score).toHaveText(start);
});

test("engine checks run 20 of 20 in the browser", async ({ page }) => {
  await page.goto("/demo/checks");
  await page.getByRole("button", { name: "Run 20 checks" }).click();
  await expect(page.getByRole("status")).toContainText("20 of 20 passed");
});

test("command palette opens with Ctrl+K and routes a question to NOVA", async ({ page }) => {
  await page.goto("/demo");
  await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Search pages or ask NOVA" });
  await expect(box).toBeFocused();
  await box.fill("what should I do next");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/demo\/nova\?q=/);
  await expect(page.getByRole("log")).toContainText("intent: next");
});

test("NOVA answers from engine output without changing data", async ({ page }) => {
  await page.goto("/demo");
  const score = await page.locator("p.text-6xl").first().innerText();
  await page.getByRole("link", { name: "NOVA assistant" }).first().click();
  await page.getByRole("button", { name: "What is my score?" }).click();
  await expect(page.getByRole("log")).toContainText(`${score.match(/\d+/)?.[0]} out of 1000`);
  await page.getByRole("link", { name: "Overview" }).first().click();
  await expect(page.locator("p.text-6xl").first()).toHaveText(score);
});

test("unknown pages return 404; /app needs a database and a session", async ({ page }) => {
  expect((await page.goto("/demo/settings"))?.status()).toBe(404);
  expect((await page.goto("/nope"))?.status()).toBe(404);
  await page.goto("/app");
  if (process.env.E2E_ACCOUNTS) await page.waitForURL("**/sign-in");
  else await expect(page.getByRole("heading", { name: "Accounts are not configured on this deployment" })).toBeVisible();
});
