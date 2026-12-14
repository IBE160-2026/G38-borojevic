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
