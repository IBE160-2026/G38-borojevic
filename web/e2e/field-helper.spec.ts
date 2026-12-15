import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 4.4 (FR-9, FR-10, AR15, UX-DR5, 15 to 18): /felthjelper is S6 until the
// Quiz is passed, then the Safety Gate (S7). Only a held ring starts a session.

type Step = { id: string; order: number };

const courseDir = new URL("../../content/course/", import.meta.url);
const steps = readdirSync(fileURLToPath(courseDir))
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const text = readFileSync(fileURLToPath(new URL(name, courseDir)), "utf-8");
    return parse(text.split(/^---\s*$/m)[1]) as Step;
  })
  .sort((a, b) => a.order - b.order);

const KEY = "felleklar:v1";
const DESKTOP = { width: 1280, height: 800 };
const HEADLINE = "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.";
const STRIP = "Motorsagen skal være AV · hele økta";

type Mode = "demo" | "live" | "down";

async function open(
  page: Page,
  url: string,
  {
    done = [],
    passed = false,
    mode = "demo",
  }: { done?: string[]; passed?: boolean; mode?: Mode } = {},
) {
  await page.route("**/api/status", (route) =>
    mode === "down"
      ? route.abort()
      : route.fulfill({
          json: {
            mode,
            promptVersion: 1,
            model: mode === "live" ? "test/model" : null,
          },
        }),
  );
  await page.goto("/kurs");
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: done,
        quizPassedAt: passed ? "2026-12-15T10:00:00.000Z" : null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

const ring = (page: Page) => page.getByTestId("hold-ring");
const fill = (page: Page) => page.getByTestId("hold-ring-fill");
const allIds = steps.map((step) => step.id);

async function holdRing(page: Page, ms: number) {
  const box = (await ring(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

test.describe("S6, locked", () => {
  test("shows the padlock, what opens it and the next ring", async ({
    page,
  }) => {
    await open(page, "/felthjelper", { done: [steps[0].id] });
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(
      "Felthjelper",
    );
    await expect(
      main.getByText("Felthjelperen åpner når du har bestått quizen."),
    ).toBeVisible();
    await expect(main.getByRole("img", { name: "Låst" })).toBeVisible();
    await expect(
      main.getByRole("link", { name: "Fortsett: ring 2" }),
    ).toHaveAttribute("href", `/kurs/${steps[1].id}`);
    await expect(
      main.getByText("Felthjelperen kjører i Demo Mode når den er åpnet."),
    ).toBeVisible();
    await expect(page.getByTestId("hold-ring")).toHaveCount(0);
  });

  test("with every ring done, it offers the Quiz", async ({ page }) => {
    await open(page, "/felthjelper", { done: allIds });
    await expect(
      page.getByRole("main").getByRole("link", { name: "Ta quizen" }),
    ).toHaveAttribute("href", "/quiz");
  });

  test("has no Demo Mode line in live mode or when api is down", async ({
    page,
  }) => {
    for (const mode of ["live", "down"] as const) {
      await open(page, "/felthjelper", { mode });
      await expect(page.getByTestId("field-helper-lock")).toBeVisible();
      await expect(page.getByText("Demo Mode")).toHaveCount(0);
    }
  });

  test("the top nav and the last Contents row lead here, with a padlock", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, "/kurs");
    const link = page
      .getByRole("navigation", { name: "Hovedmeny" })
      .getByRole("link", { name: /Felthjelper/ });
    await expect(link.getByRole("img", { name: "låst" })).toBeVisible();
    const row = page.getByRole("main").getByRole("link", { name: /Kjernen/ });
    await expect(row).toContainText("Låst");
    await row.click();
    await expect(page).toHaveURL(/\/felthjelper$/);
    await expect(page.getByTestId("field-helper-lock")).toBeVisible();
  });
});

test.describe("S7, the Safety Gate", () => {
  test("shows the headline, the lines, the ring and the way out", async ({
    page,
  }) => {
    await open(page, "/felthjelper", { done: allIds, passed: true });
    const main = page.getByRole("main");
    await expect(main.getByText(HEADLINE)).toBeVisible();
    await expect(
      main.getByText(
        "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar.",
      ),
    ).toBeVisible();
    await expect(
      main.getByText(/Felleklar sertifiserer ingen og erstatter ikke/),
    ).toBeVisible();
    await expect(main.getByRole("button", { name: "Hold inne" })).toBeVisible();
    await expect(main.getByRole("checkbox")).toHaveCount(0);
    await expect(
      main.getByRole("link", { name: "Ikke nå · tilbake til kurset" }),
    ).toHaveAttribute("href", "/kurs");
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
    const box = await ring(page).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(112);
    expect(box!.height).toBeGreaterThanOrEqual(112);
  });

  test("the core is ochre with a tick, and the nav and S1 are open", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, "/kurs", { done: allIds, passed: true });
    const core = page.locator('[data-testid="stump"] [data-part="core"]');
    await expect(core).toHaveAttribute("data-passed", "true");
    await expect(core).toHaveCSS("fill", "rgb(226, 169, 59)");
    await expect(page.locator('[data-part="tick"]')).toHaveCount(1);
    await expect(page.getByText(/Felthjelper åpen\./).first()).toBeAttached();
    const nav = page.getByRole("navigation", { name: "Hovedmeny" });
    await expect(
      nav.getByRole("link", { name: /Felthjelper/ }).getByRole("img"),
    ).toHaveCount(0);
    await expect(
      page.getByRole("main").getByRole("link", { name: /Kjernen/ }),
    ).toContainText("åpen");
  });

  test("a short hold empties the ring and starts nothing", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await holdRing(page, 1000);
    await expect(fill(page)).toHaveAttribute("data-progress", "0.00");
    await expect(page.getByText(HEADLINE)).toBeVisible();
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
  });

  test("the ring fills while held and announces 50 %", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    const box = (await ring(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1200);
    const value = Number(await fill(page).getAttribute("data-progress"));
    expect(value).toBeGreaterThan(0.4);
    expect(value).toBeLessThan(0.9);
    await expect(
      page.getByRole("status").filter({ hasText: "Halvveis." }),
    ).toHaveCount(1);
    await page.mouse.up();
    await expect(fill(page)).toHaveAttribute("data-progress", "0.00");
  });

  test("a tap shows the hint and starts nothing", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await ring(page).click();
    await expect(page.getByTestId("hold-hint")).toHaveText(
      "Hold i 2 sekunder.",
    );
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
    await expect(page.getByText(HEADLINE)).toBeVisible();
  });

  test("Escape, Enter or Space pressed briefly, and scrolling, do not confirm", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 300 });
    await open(page, "/felthjelper", { passed: true });
    await ring(page).focus();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(500);
    await expect(page.getByText(HEADLINE)).toBeVisible();
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
  });

  test("a held pointer confirms and pins the strip first", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 300 });
    await open(page, "/felthjelper", { passed: true });
    await ring(page).scrollIntoViewIfNeeded();
    await holdRing(page, 2400);
    const strip = page.getByTestId("saw-off-strip");
    await expect(strip).toHaveText(STRIP);
    await expect(page.getByTestId("safety-gate")).toHaveCount(0);
    // First thing in the page content, with no way to close it.
    await expect(
      page.locator("body > *").first().getByTestId("saw-off-strip"),
    ).toBeVisible();
    await expect(strip.getByRole("button")).toHaveCount(0);
    // Inside a named landmark, so it is not loose content outside every landmark.
    await expect(
      page
        .getByRole("region", { name: "Påminnelse" })
        .getByTestId("saw-off-strip"),
    ).toBeVisible();
    // Pinned: it stays at the top of the viewport when the page scrolls.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const box = await strip.boundingBox();
    expect(box!.y).toBeLessThanOrEqual(1);
    expect(box!.width).toBeGreaterThanOrEqual(389);
  });

  test("Space held 2 s confirms", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await ring(page).focus();
    await page.keyboard.down("Space");
    await page.waitForTimeout(2400);
    await page.keyboard.up("Space");
    await expect(page.getByTestId("saw-off-strip")).toHaveText(STRIP);
  });

  test("Enter released early cancels", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await ring(page).focus();
    await page.keyboard.down("Enter");
    await page.waitForTimeout(900);
    await page.keyboard.up("Enter");
    await expect(fill(page)).toHaveAttribute("data-progress", "0.00");
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
  });

  test("a hold interrupted by a hidden page does not confirm (#25)", async ({
    page,
  }) => {
    await open(page, "/felthjelper", { passed: true });
    await ring(page).focus();
    await page.keyboard.down("Space");
    await page.waitForTimeout(600);
    // Tab switched or phone locked: the page reports itself hidden.
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "visible",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(300);
    await page.keyboard.up("Space");
    await expect(fill(page)).toHaveAttribute("data-progress", "0.00");
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
    await expect(page.getByTestId("hold-hint")).toHaveText("");
  });

  test("reopening starts at the gate again", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await holdRing(page, 2400);
    await expect(page.getByTestId("saw-off-strip")).toBeVisible();

    // Leave through the app and come back by link, then by reload.
    await page
      .getByRole("link", { name: /Innhold/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/kurs$/);
    await page
      .getByRole("main")
      .getByRole("link", { name: /Kjernen/ })
      .click();
    await expect(page).toHaveURL(/\/felthjelper$/);
    await expect(page.getByText(HEADLINE)).toBeVisible();
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);

    await holdRing(page, 2400);
    await expect(page.getByTestId("saw-off-strip")).toBeVisible();
    await page.reload();
    await expect(page.getByText(HEADLINE)).toBeVisible();
  });

  test("storage holds no trace of the gate", async ({ page }) => {
    await open(page, "/felthjelper", { passed: true });
    await holdRing(page, 2400);
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys).toEqual([KEY]);
    const stored = await page.evaluate((key) => localStorage.getItem(key), KEY);
    expect(Object.keys(JSON.parse(stored!)).sort()).toEqual([
      "completedStepIds",
      "lastAttemptQuestionIds",
      "quizPassedAt",
      "version",
    ]);
  });
});
