import { expect, test } from "@playwright/test";

// OldBrowserNotice: shown only when the page never comes alive (JavaScript
// off or a browser older than Next.js 16 supports). It waits 4 s in CSS.

test("a working browser never shows the old-browser notice", async ({
  page,
}) => {
  await page.goto("/kurs");
  await page.waitForTimeout(4_500);
  await expect(page.getByTestId("old-browser-notice")).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the notice appears after a few seconds and names the browsers", async ({
    page,
  }) => {
    await page.goto("/kurs");
    const notice = page.getByTestId("old-browser-notice");
    await expect(notice).toBeHidden();
    await expect(notice).toBeVisible({ timeout: 6_000 });
    await expect(notice).toContainText("Siden virker ikke i denne nettleseren");
    await expect(notice).toContainText("Safari 16.4");
  });
});

test("a new browser on a slow connection does not see the notice (#127)", async ({
  page,
}) => {
  // Hold every script back for 6 s: React hydrates late, after the 4 s delay.
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6_000));
    await route.continue();
  });
  await page.goto("/kurs", { waitUntil: "commit" });
  await page.waitForTimeout(5_000);
  await expect(page.locator("html")).toHaveAttribute(
    "data-moderne-nettleser",
    "",
  );
  await expect(page.getByTestId("old-browser-notice")).toBeHidden();
});

test("an old browser whose scripts fail still sees the notice", async ({
  page,
}) => {
  // Fake an old browser: no color-mix() support, and the app's scripts fail.
  await page.addInitScript(() => {
    CSS.supports = () => false;
  });
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/kurs");
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-moderne-nettleser",
  );
  await expect(page.getByTestId("old-browser-notice")).toBeVisible({
    timeout: 6_000,
  });
});
