import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 3.2 (FR-3, UX-DR15, UX-DR30, DR3): /quiz is S3 when every step is done
// and the lock state otherwise. The attempt itself is Story 3.3.

type Step = { id: string; order: number };

const courseDir = new URL("../../content/course/", import.meta.url);
const steps = readdirSync(fileURLToPath(courseDir))
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const text = readFileSync(fileURLToPath(new URL(name, courseDir)), "utf-8");
    return parse(text.split(/^---\s*$/m)[1]) as Step;
  })
  .sort((a, b) => a.order - b.order);

const N = steps.length;
const KEY = "felleklar:v1";
const DESKTOP = { width: 1280, height: 800 };

async function open(page: Page, url: string, done: string[] = []) {
  await page.route("**/api/status", (route) => route.abort());
  await page.goto("/kurs");
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: done,
        quizPassedAt: null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test("a fresh context sees the lock state on /quiz, with no way to start", async ({
  page,
}) => {
  await open(page, "/quiz");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz");
  const main = page.getByRole("main");
  await expect(main.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();
  await expect(main.getByRole("img", { name: "Låst" })).toBeVisible();
  const link = main.getByRole("link", { name: "Fortsett: ring 1" });
  await expect(link).toHaveAttribute("href", `/kurs/${steps[0].id}`);
  await expect(main.getByRole("button", { name: "Start quizen" })).toHaveCount(
    0,
  );
});

test("with every step done, /quiz is S3 and survives a reload", async ({
  page,
}) => {
  await open(
    page,
    "/quiz",
    steps.map((step) => step.id),
  );
  const start = page.getByRole("main").getByRole("button", {
    name: "Start quizen",
  });
  await expect(start).toBeVisible();
  await expect(page.getByText("Quizen er åpen.")).toBeVisible();
  await expect(page.locator('[data-part="bark"] [data-segment]')).toHaveCount(
    20,
  );
  await expect(page.getByText(`${N} av ${N} ringer er fylt`)).toBeAttached();
  await page.reload();
  await expect(start).toBeVisible();
  await start.focus();
  await expect(start).toBeFocused();
});

test("the bark row and the top nav lead to the lock state", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await open(page, "/kurs", [steps[0].id]);
  const nav = page.getByRole("navigation", { name: "Hovedmeny" });
  const quizLink = nav.getByRole("link", { name: /Quiz/ });
  await expect(quizLink.getByRole("img", { name: "låst" })).toBeVisible();

  const row = page.getByRole("main").getByRole("link", { name: /Barken/ });
  await expect(row).toContainText("Låst");
  await row.click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();

  await page.goto("/kurs");
  await nav.getByRole("link", { name: /Quiz/ }).click();
  await expect(page).toHaveURL(/\/quiz$/);
});

test("a step added after completion locks the Quiz again", async ({ page }) => {
  // One id missing from the stored list stands for a step added later.
  await open(
    page,
    "/quiz",
    steps.slice(0, -1).map((step) => step.id),
  );
  await expect(page.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();
  await expect(
    page.getByRole("link", { name: `Fortsett: ring ${N}` }),
  ).toHaveAttribute("href", `/kurs/${steps[N - 1].id}`);
});
