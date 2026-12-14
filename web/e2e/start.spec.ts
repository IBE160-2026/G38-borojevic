import { expect, test } from "@playwright/test";

const HEADLINE = "Lær å felle et tre, ring for ring.";

test("start page shows the landing headline", async ({ page }) => {
  await page.goto("/");
  const headings = page.getByRole("heading", { level: 1 });
  await expect(headings).toHaveCount(1);
  await expect(headings).toHaveText(HEADLINE);
});

test("start page renders when api calls fail", async ({ page }) => {
  // The page must not depend on api. Fail every /api request from the browser.
  await page.route("**/api/**", (route) => route.abort());
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADLINE);
});

test("/api/health on the web port reaches api through the rewrite", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});
