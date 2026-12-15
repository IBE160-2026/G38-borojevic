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
