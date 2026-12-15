import { expect, test } from "@playwright/test";

// Security headers on pages, on a 404 and on /api through the rewrite. web
// sets them in next.config.ts; api sets its own (stricter) ones, because
// Next.js does not add headers to responses it proxies. No X-Powered-By.

for (const path of [
  "/",
  "/kurs",
  "/felthjelper",
  "/finnes-ikke",
  "/api/health",
]) {
  test(`security headers on ${path}`, async ({ request }) => {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["referrer-policy"]).toMatch(
      /^(no-referrer|strict-origin-when-cross-origin)$/,
    );
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
}

test("the app cannot be shown inside a frame", async ({ page }) => {
  await page.setContent(
    `<iframe id="f" src="${test.info().project.use.baseURL}/felthjelper"></iframe>`,
  );
  // Chrome blocks the framed page: its document stays empty or about:blank.
  await page.waitForTimeout(1500);
  const framed = page.frames().find((f) => f.url().includes("/felthjelper"));
  const text = framed
    ? await framed
        .locator("body")
        .innerText()
        .catch(() => "")
    : "";
  expect(text).not.toContain("Felleklar");
});
