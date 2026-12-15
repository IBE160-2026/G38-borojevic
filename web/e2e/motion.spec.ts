import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 2.7 (UX-DR32, UX-DR33, AR24): the course moments, and reduced motion.
// With `prefers-reduced-motion` every zoom and fill is an instant swap with the
// same end state, and no motion blocks input. Progress is in this browser, so
// api is stopped for every page (the Course works without it).

const courseDir = new URL("../../content/course/", import.meta.url);
const steps = readdirSync(fileURLToPath(courseDir))
  .filter((name) => name.endsWith(".md"))
  .map(
    (name) =>
      parse(
        readFileSync(fileURLToPath(new URL(name, courseDir)), "utf-8").split(
          /^---\s*$/m,
        )[1],
      ) as { id: string; order: number },
  )
  .sort((a, b) => a.order - b.order);
const KEY = "felleklar:v1";
const OCHRE = "rgb(226, 169, 59)";

async function openPage(page: Page, url: string) {
  await page.route("**/api/status", (route) => route.abort());
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

async function seed(page: Page, ids: string[], url: string) {
  await openPage(page, "/kurs");
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: ids,
        quizPassedAt: null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

const css = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        animationName: s.animationName,
        animationDuration: s.animationDuration,
        transitionDuration: s.transitionDuration,
      };
    });

const ZOOM = ".motion-zoom-in";
const SLIDE = ".motion-slide-up";
const GROW = ".motion-grow";
const ringPath = (page: Page, n: number) =>
  page.getByTestId("stump").first().locator(`[data-ring="${n}"]`);

test.describe("with motion", () => {
  test("landing to contents: the stump zooms in and the list slides up", async ({
    page,
  }) => {
    await openPage(page, "/kurs");
    const zoom = await css(page, ZOOM);
    expect(zoom.animationName).toBe("motion-zoom-in");
    expect(zoom.animationDuration).toBe("0.5s");
    const slide = await css(page, SLIDE);
    expect(slide.animationName).toBe("motion-slide-up");
    expect(slide.animationDuration).toBe("0.2s");
  });

  test("a step opens: the illustration grows and the ring brightens", async ({
    page,
  }) => {
    await openPage(page, `/kurs/${steps[0].id}`);
    const grow = await css(page, GROW);
    expect(grow.animationName).toBe("motion-grow");
    expect(grow.animationDuration).toBe("0.5s");
    const ring = page.getByTestId("stump").first().locator('[data-ring="1"]');
    await expect(ring).toHaveAttribute("data-state", "current");
    await expect(ring).toHaveClass(/motion-brighten/);
    const brighten = await ring.evaluate(
      (el) => getComputedStyle(el).animationName,
    );
    expect(brighten).toBe("motion-brighten");
  });

  test('"Ferdig, neste ring": the ring fills, the next turns ochre, the tick draws', async ({
    page,
  }) => {
    test.skip(steps.length < 2, "needs two steps");
    await seed(page, [], `/kurs/${steps[0].id}`);
    await page.getByRole("button", { name: "Ferdig, neste ring" }).click();
    await expect(page).toHaveURL(new RegExp(`/kurs/${steps[1].id}$`));
    const ring1 = ringPath(page, 1);
    const ring2 = ringPath(page, 2);
    // The end state, once the 500 ms fill has run.
    await expect(ring1).toHaveAttribute("data-state", "done");
    await expect(ring2).toHaveAttribute("data-state", "current");
    await expect(ring2).toHaveCSS("fill", OCHRE);
    expect((await css(page, '[data-ring="1"]')).transitionDuration).toBe(
      "0.5s",
    );
    // The tick is in the contents margin and draws in.
    await page
      .getByRole("banner")
      .getByRole("link", { name: "‹ Innhold" })
      .click();
    const tick = page
      .getByRole("main")
      .locator("ol > li")
      .first()
      .locator(".motion-tick");
    await expect(tick).toHaveCount(1);
    expect((await css(page, ".motion-tick")).animationName).toBe("motion-draw");
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("contents and step: no animation, the same end state", async ({
    page,
  }) => {
    await openPage(page, "/kurs");
    for (const selector of [ZOOM, SLIDE]) {
      expect((await css(page, selector)).animationName, selector).toBe("none");
    }
    await expect(page.getByRole("main").locator("ol > li")).toHaveCount(
      steps.length + 2,
    );
    await expect(ringPath(page, 1)).toHaveAttribute("data-state", "current");

    await openPage(page, `/kurs/${steps[0].id}`);
    expect((await css(page, GROW)).animationName).toBe("none");
    const ring = ringPath(page, 1);
    await expect(ring).toHaveAttribute("data-state", "current");
    expect(
      await ring.evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test('"Ferdig, neste ring" is an instant swap, and the click is never blocked', async ({
    page,
  }) => {
    test.skip(steps.length < 2, "needs two steps");
    await seed(page, [], `/kurs/${steps[0].id}`);
    await page.getByRole("button", { name: "Ferdig, neste ring" }).click();
    // No waiting for any motion: the next step is there at once.
    await expect(page).toHaveURL(new RegExp(`/kurs/${steps[1].id}$`), {
      timeout: 2000,
    });
    const ring1 = ringPath(page, 1);
    const ring2 = ringPath(page, 2);
    await expect(ring1).toHaveAttribute("data-state", "done");
    await expect(ring2).toHaveAttribute("data-state", "current");
    // The same end state as with motion, with no transition left to wait for.
    await expect(ring2).toHaveCSS("fill", OCHRE);
    // "0.01ms" from the global reduced-motion rule: instant for every purpose.
    const { transitionDuration } = await css(page, '[data-ring="1"]');
    expect(Number.parseFloat(transitionDuration)).toBeLessThan(0.001);

    await page
      .getByRole("banner")
      .getByRole("link", { name: "‹ Innhold" })
      .click();
    await expect(page).toHaveURL(/\/kurs$/);
    const tick = page
      .getByRole("main")
      .locator("ol > li")
      .first()
      .getByRole("img", { name: "ferdig" });
    await expect(tick).toBeVisible();
    expect((await css(page, ".motion-tick")).animationName).toBe("none");
  });
});
