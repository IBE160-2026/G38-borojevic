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
    test(`writes docs/screenshots/${file}`, async ({ page }) => {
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
          new URL(`../../docs/screenshots/${file}`, import.meta.url),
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

  const pages = [
    { file: "kurs-innhold.png", path: "/kurs" },
    { file: "kurs-steg.png", path: "/kurs/step-drivstoff" },
  ];

  for (const { file, path } of pages) {
    test(`writes docs/screenshots/${file}`, async ({ page }) => {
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
          new URL(`../../docs/screenshots/${file}`, import.meta.url),
        ),
        fullPage: true,
      });
    });
  }
});

// Story 6.3 (DR4): a Quiz question and a result, for the README. An attempt
// that always picks the first option cannot pass, so the result is a fail.
test.describe("README Quiz screenshots", () => {
  test.skip(process.env.SCREENSHOT !== "1", "set SCREENSHOT=1 to write them");

  const courseDir = new URL("../../content/course/", import.meta.url);
  const stepIds = () =>
    readdirSync(fileURLToPath(courseDir))
      .filter((name) => name.endsWith(".md"))
      .map((name) => {
        const head = readFileSync(
          fileURLToPath(new URL(name, courseDir)),
          "utf-8",
        ).split(/^---\s*$/m)[1];
        return {
          id: /^id:\s*['"]?([^'"\n]+)/m.exec(head)![1].trim(),
          order: Number(/^order:\s*(\d+)/m.exec(head)![1]),
        };
      })
      .sort((a, b) => a.order - b.order)
      .map((step) => step.id);

  test("writes docs/screenshots/quiz-sporsmal.png and quiz-resultat.png", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("**/api/status", (route) =>
      route.fulfill({ json: { mode: "demo", promptVersion: 1, model: null } }),
    );
    await page.goto("/kurs");
    await page.evaluate(
      ([key, value]) => localStorage.setItem(key, value),
      [
        "felleklar:v1",
        JSON.stringify({
          version: 1,
          completedStepIds: stepIds(),
          quizPassedAt: null,
          lastAttemptQuestionIds: [],
        }),
      ],
    );
    await page.goto("/quiz");
    await page.waitForLoadState("networkidle");
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Start quizen" }).click();
    await expect(main.getByRole("button", { name: "Svar" })).toBeVisible();
    const hide = "nextjs-portal { display: none !important; }";
    const out = (file: string) =>
      fileURLToPath(new URL(`../../docs/screenshots/${file}`, import.meta.url));
    await page.addStyleTag({ content: hide });
    await page.screenshot({ path: out("quiz-sporsmal.png"), fullPage: true });
    for (let i = 1; i <= 20; i++) {
      const radio = main.locator('input[type="radio"]').first();
      if (await radio.count()) await radio.check();
      await main.getByRole("button", { name: "Svar", exact: true }).click();
      await main
        .getByRole("button", {
          name: i === 20 ? "Se resultatet" : "Neste spørsmål",
        })
        .click();
    }
    await expect(main).toContainText("Ikke bestått");
    await page.addStyleTag({ content: hide });
    await page.waitForTimeout(800);
    await page.screenshot({ path: out("quiz-resultat.png"), fullPage: true });
  });
});

// Story 4.7 (DR4): a Warning and a Hard Stop in Demo Mode, for the Epic 4
// README. Needs api in Demo Mode (see playwright.config.ts).
test.describe("README Field Helper screenshots", () => {
  test.skip(process.env.SCREENSHOT !== "1", "set SCREENSHOT=1 to write them");

  const courseDir = new URL("../../content/course/", import.meta.url);
  const stepIds = () =>
    readdirSync(fileURLToPath(courseDir))
      .filter((name) => name.endsWith(".md"))
      .map((name) => {
        const head = readFileSync(
          fileURLToPath(new URL(name, courseDir)),
          "utf-8",
        ).split(/^---\s*$/m)[1];
        return {
          id: /^id:\s*['"]?([^'"\n]+)/m.exec(head)![1].trim(),
          order: Number(/^order:\s*(\d+)/m.exec(head)![1]),
        };
      })
      .sort((a, b) => a.order - b.order)
      .map((step) => step.id);

  const fhShots = [
    { file: "felthjelper-advarsel.png", scenario: 5, shown: "warning-cards" },
    {
      file: "felthjelper-hard-stopp.png",
      scenario: 4,
      shown: "hard-stop-screen",
    },
  ];

  for (const { file, scenario, shown } of fhShots) {
    test(`writes docs/screenshots/${file}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/kurs");
      await page.evaluate(
        ([key, value]) => localStorage.setItem(key, value),
        [
          "felleklar:v1",
          JSON.stringify({
            version: 1,
            completedStepIds: stepIds(),
            quizPassedAt: "2026-12-15T10:00:00.000Z",
            lastAttemptQuestionIds: [],
          }),
        ],
      );
      await page.goto("/felthjelper");
      await page.waitForLoadState("networkidle");
      const box = (await page.getByTestId("hold-ring").boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(2400);
      await page.mouse.up();
      await page.getByTestId(`scenario-${scenario}`).click();
      await page.getByRole("button", { name: "Send" }).click();
      await expect(page.getByTestId(shown)).toBeVisible();
      await page.addStyleTag({
        content: "nextjs-portal { display: none !important; }",
      });
      await page.screenshot({
        path: fileURLToPath(
          new URL(`../../docs/screenshots/${file}`, import.meta.url),
        ),
        fullPage: true,
      });
    });
  }
});
