import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

// Story 1.5 (DR4): screenshots of the landing page for the README.
// Opt-in, so the normal test run does not rewrite them:
//   npm run screenshot

const shots = [
  { file: "startside-pc.png", viewport: { width: 1440, height: 900 } },
  { file: "startside-mobil.png", viewport: { width: 390, height: 844 } },
];

test.describe("README screenshots", () => {
  test.skip(process.env.SCREENSHOT !== "1", "set SCREENSHOT=1 to write them");

  for (const { file, viewport } of shots) {
    test(`writes docs/skjermbilder/${file}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      // Demo mode, as an assessor without an AI key sees it.
      await page.route("**/api/status", (route) =>
        route.fulfill({
          json: { mode: "demo", promptVersion: 1, model: null },
        }),
      );
      await page.goto("/");
      await expect(page.getByTestId("demo-badge")).toBeVisible();
      await page.waitForLoadState("networkidle");
      // Hide the Next.js dev-tools indicator that `next dev` adds.
      await page.addStyleTag({
        content: "nextjs-portal { display: none !important; }",
      });
      await page.screenshot({
        path: fileURLToPath(
          new URL(`../../docs/skjermbilder/${file}`, import.meta.url),
        ),
        fullPage: true,
      });
    });
  }
});

// Story 2.7 (DR4): the contents list and a step, for the Epic 2 README. Three
// steps are done, so the list shows ticks, the current row and locked rows.
test.describe("README course screenshots", () => {
  test.skip(process.env.SCREENSHOT !== "1", "set SCREENSHOT=1 to write them");

  const courseDir = new URL("../../content/course/", import.meta.url);
  const ids = readdirSync(fileURLToPath(courseDir))
    .filter((name) => name.endsWith(".md"))
    .map((name) =>
      /^id:\s*(\S+)/m
        .exec(
          readFileSync(fileURLToPath(new URL(name, courseDir)), "utf-8"),
        )![1]
        .replace(/['"]/g, ""),
    )
    .sort();
  void ids;

  const pages = [
    { file: "kurs-innhold.png", path: "/kurs" },
    { file: "kurs-steg.png", path: "/kurs/step-drivstoff" },
  ];

  for (const { file, path } of pages) {
    test(`writes docs/skjermbilder/${file}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.route("**/api/status", (route) =>
        route.fulfill({
          json: { mode: "demo", promptVersion: 1, model: null },
        }),
      );
      await page.goto("/");
      await page.evaluate(() =>
        localStorage.setItem(
          "felleklar:v1",
          JSON.stringify({
            version: 1,
            completedStepIds: [
              "step-verneutstyr",
              "step-sagas-sikkerhetsutstyr",
              "step-oppstart-og-kast",
            ],
            quizPassedAt: null,
            lastAttemptQuestionIds: [],
          }),
        ),
      );
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.addStyleTag({
        content: "nextjs-portal { display: none !important; }",
      });
      await page.waitForTimeout(800);
      await page.screenshot({
        path: fileURLToPath(
          new URL(`../../docs/skjermbilder/${file}`, import.meta.url),
        ),
        fullPage: true,
      });
    });
  }
});
