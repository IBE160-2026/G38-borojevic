import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 2.4 (FR-3, UX-DR5, DR28, DR29, DR3): the Stump on /, /kurs and the
// step header, and starting or continuing from the landing page. N is the
// number of content/course files. Tests that need ring 2 are skipped until
// Story 2.5; Vitest covers those states with a fake course.

type Step = { id: string; order: number; title: string };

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
const PHONE = { width: 390, height: 844 };
const NEEDS_RING_2 = "needs ring 2 (Story 2.5)";
const FIRST_HEADING = "Lær å felle et tre, ring for ring.";
const TEXT_EQUIVALENT = /ringer er fylt\. Quiz låst\. Felthjelper låst\./;
// The dev server compiles a route on its first client navigation, which can
// take longer than the default 5 s.
const NAVIGATION = { timeout: 20_000 };

/** Load a page with api down: none of this needs it. */
async function openPage(page: Page, url: string) {
  await page.route("**/api/status", (route) => route.abort());
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

const progressValue = (ids: string[]) =>
  JSON.stringify({
    version: 1,
    completedStepIds: ids,
    quizPassedAt: null,
    lastAttemptQuestionIds: [],
  });

/** Store this raw value before any page script runs, on every load. */
async function seedRaw(page: Page, raw: string) {
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [KEY, raw],
  );
}

const stumpIn = (page: Page, scope: "main" | "banner") =>
  page.getByRole(scope).getByTestId("stump");

/** The rings' data-state, ring 1 first, once storage has been read. */
async function ringStates(page: Page, scope: "main" | "banner" = "main") {
  const stump = stumpIn(page, scope);
  await expect(stump).not.toHaveAttribute("data-pending", "true");
  return stump.locator("[data-ring]").evaluateAll((rings) =>
    rings
      .map((ring) => ({
        n: Number(ring.getAttribute("data-ring")),
        state: ring.getAttribute("data-state"),
      }))
      .sort((a, b) => a.n - b.n)
      .map((ring) => ring.state),
  );
}

const freshStates = () =>
  steps.map((_, index) => (index === 0 ? "current" : "open"));

async function expectFirstVisit(page: Page) {
  const main = page.getByRole("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    FIRST_HEADING,
  );
  const start = main.getByRole("link", { name: "Start kurset" });
  await expect(start).toBeVisible();
  await expect(start).toHaveAttribute("href", `/kurs/${steps[0].id}`);
  await expect(main.getByText("Hei igjen.")).toHaveCount(0);
  await expect(main.getByText(`0 av ${N} ringer er fylt`)).toBeVisible();
  expect(await ringStates(page)).toEqual(freshStates());
}

test.describe("landing", () => {
  test("first visit: heading, an empty stump and Start kurset to step 1", async ({
    page,
  }) => {
    await openPage(page, "/");
    await expectFirstVisit(page);
    const main = page.getByRole("main");

    // The one primary action in main is "Start kurset".
    const primaries = main.locator("a.bg-moss, button.bg-moss");
    await expect(primaries).toHaveCount(1);
    await expect(primaries).toHaveText("Start kurset");

    // Ring 1 is ochre with a 2 px ink outline, the others (if any) dashed.
    const ring1 = stumpIn(page, "main").locator('[data-ring="1"]');
    await expect(ring1).toHaveCSS("fill", "rgb(226, 169, 59)");
    await expect(ring1).toHaveCSS("stroke", "rgb(43, 33, 24)");
    await expect(ring1).toHaveCSS("stroke-width", "2px");
    if (N >= 2) {
      await expect(
        stumpIn(page, "main").locator('[data-state="open"]').first(),
      ).toHaveCSS("stroke-dasharray", /\d/);
    }
    // The bark is a dashed outline in every state.
    await expect(stumpIn(page, "main").locator('[data-part="bark"]')).toHaveCSS(
      "stroke-dasharray",
      /\d/,
    );

    await main.getByRole("link", { name: "Start kurset" }).click();
    await expect(page).toHaveURL(
      new RegExp(`/kurs/${steps[0].id}$`),
      NAVIGATION,
    );
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(steps[0].title);
    await expect(h1).toBeFocused();
  });

  test("before storage is read: the server HTML has a pending stump and no action", async ({
    page,
  }) => {
    const response = await page.request.get("/");
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const main = /<main[\s>][\s\S]*?<\/main>/.exec(html)?.[0] ?? "";
    expect(main).toContain('data-testid="stump"');
    expect(main).toContain('data-pending="true"');
    expect(main).toContain(FIRST_HEADING);
    for (const text of ["Start kurset", "Fortsett", "ringer er fylt"]) {
      expect(main).not.toContain(text);
    }

    // /kurs (main stump) and the step page (header mini) are pending too.
    for (const [url, landmark] of [
      ["/kurs", "main"],
      [`/kurs/${steps[0].id}`, "header"],
    ] as const) {
      const res = await page.request.get(url);
      expect(res.ok(), url).toBe(true);
      const part =
        new RegExp(`<${landmark}[\\s>][\\s\\S]*?</${landmark}>`).exec(
          await res.text(),
        )?.[0] ?? "";
      expect(part, url).toMatch(
        /<div data-testid="stump"[^>]*data-pending="true"/,
      );
      expect(part, url).not.toContain("ringer er fylt");
    }
  });

  test("every step done: Hei igjen, all rings filled, Se hele innholdet to /kurs", async ({
    page,
  }) => {
    await seedRaw(page, progressValue(steps.map((step) => step.id)));
    await openPage(page, "/");
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hei igjen. Alle ringene er fylt.",
    );
    await expect(main.getByText(`${N} av ${N} ringer er fylt`)).toBeVisible();
    expect(await ringStates(page)).toEqual(steps.map(() => "done"));
    await expect(main.getByText("Start kurset")).toHaveCount(0);
    await expect(main.getByText(/Fortsett/)).toHaveCount(0);

    const primaries = main.locator("a.bg-moss, button.bg-moss");
    await expect(primaries).toHaveCount(1);
    const all = main.getByRole("link", { name: "Se hele innholdet" });
    await expect(primaries).toHaveText("Se hele innholdet");
    await all.click();
    await expect(page).toHaveURL(/\/kurs$/, NAVIGATION);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Innhold");
  });

  test("returning mid-course: Ring 2 venter and Fortsett opens step 2", async ({
    page,
  }) => {
    test.skip(N < 2, NEEDS_RING_2);
    await seedRaw(page, progressValue([steps[0].id]));
    await openPage(page, "/");
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hei igjen. Ring 2 venter.",
    );
    await expect(main.getByText(`1 av ${N} ringer er fylt`)).toBeVisible();
    await expect(main.getByText("Start kurset")).toHaveCount(0);
    const all = main.getByRole("link", { name: "Se hele innholdet" });
    await expect(all).toHaveAttribute("href", "/kurs");
    const resume = main.getByRole("link", {
      name: "Fortsett der du slapp: ring 2",
    });
    await expect(resume).toHaveAttribute("href", `/kurs/${steps[1].id}`);
    await resume.click();
    await expect(page).toHaveURL(
      new RegExp(`/kurs/${steps[1].id}$`),
      NAVIGATION,
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      steps[1].title,
    );
  });

  test("a gap: step 3 stored without step 2 waits on ring 2", async ({
    page,
  }) => {
    test.skip(N < 3, "needs ring 3 (Story 2.5)");
    await seedRaw(page, progressValue([steps[0].id, steps[2].id]));
    await openPage(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hei igjen. Ring 2 venter.",
    );
    expect((await ringStates(page)).slice(0, 3)).toEqual([
      "done",
      "current",
      "open",
    ]);
  });

  for (const [name, raw] of [
    ["an old version", JSON.stringify({ version: 0, completedStepIds: [] })],
    ["corrupt JSON", "{bad"],
    ["the wrong shape", JSON.stringify({ version: 1, completedStepIds: 3 })],
    ["only unknown ids", progressValue(["step-finnes-ikke"])],
  ] as const) {
    test(`${name} looks like a first visit, and the notice says why`, async ({
      page,
    }) => {
      await seedRaw(page, raw);
      await openPage(page, "/");
      await expectFirstVisit(page);
      const notice = page
        .getByRole("main")
        .getByText(/^Fremgangen lagres bare i denne nettleseren/);
      await expect(notice).toBeVisible();
      await expect(notice).toContainText("sletter nettleserdata");
      await expect(notice).toContainText("nullstille fremgangen");
    });
  }

  test("no text on the landing is a name", async ({ page }) => {
    await seedRaw(page, progressValue(steps.map((step) => step.id)));
    await openPage(page, "/");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText("Hei igjen. Alle ringene er fylt.");
    const text = await page.getByRole("main").innerText();
    expect(text).not.toMatch(/Hei igjen,|\bKari\b|\bPer\b/);
    expect(text).not.toContain("!");
  });

  test("another tab finishing a step updates the landing without a reload", async ({
    context,
  }) => {
    const landing = await context.newPage();
    await openPage(landing, "/");
    await expectFirstVisit(landing);

    const step = await context.newPage();
    await openPage(step, `/kurs/${steps[0].id}`);
    await step
      .getByRole("main")
      .getByRole("button", { name: N === 1 ? "Ferdig" : "Ferdig, neste ring" })
      .click();

    await expect(landing.getByRole("heading", { level: 1 })).toHaveText(
      N === 1
        ? "Hei igjen. Alle ringene er fylt."
        : "Hei igjen. Ring 2 venter.",
    );
    await expect(
      landing.getByRole("main").getByText(`1 av ${N} ringer er fylt`),
    ).toBeVisible();
  });

  test("layout: phone has the stump under the h1 and above the intro; desktop has it right", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await openPage(page, "/");
    await expectFirstVisit(page);
    const main = page.getByRole("main");
    const h1 = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    let stump = (await stumpIn(page, "main").boundingBox())!;
    const intro = (await main
      .getByText(/^Felleklar er et gratis kurs/)
      .boundingBox())!;
    const start = (await main
      .getByRole("link", { name: "Start kurset" })
      .boundingBox())!;
    expect(stump.y).toBeGreaterThanOrEqual(h1.y + h1.height - 1);
    expect(intro.y).toBeGreaterThanOrEqual(stump.y + stump.height - 1);
    expect(start.y).toBeGreaterThanOrEqual(intro.y + intro.height - 1);
    expect(stump.width).toBeLessThanOrEqual(320);

    await page.setViewportSize(DESKTOP);
    stump = (await stumpIn(page, "main").boundingBox())!;
    const heading = (await page
      .getByRole("heading", { level: 1 })
      .boundingBox())!;
    expect(stump.x).toBeGreaterThanOrEqual(heading.x + heading.width);
    expect(stump.y).toBeLessThan(heading.y + heading.height);
  });
});

test.describe("/kurs", () => {
  const list = (page: Page) => page.getByRole("main").locator("ol").first();

  test("phone: the stump is above the list; desktop: left of it", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await openPage(page, "/kurs");
    expect(await ringStates(page)).toEqual(freshStates());
    let stump = (await stumpIn(page, "main").boundingBox())!;
    let rows = (await list(page).boundingBox())!;
    expect(stump.y + stump.height).toBeLessThanOrEqual(rows.y + 1);

    await page.setViewportSize(DESKTOP);
    stump = (await stumpIn(page, "main").boundingBox())!;
    rows = (await list(page).boundingBox())!;
    expect(stump.x + stump.width).toBeLessThanOrEqual(rows.x + 1);
    expect(stump.y).toBeLessThan(rows.y + rows.height);
  });

  test("hovering or focusing row 1 outlines ring 1 only; leaving clears it", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await openPage(page, "/kurs");
    await ringStates(page);
    const stump = stumpIn(page, "main");
    const highlighted = stump.locator('[data-highlighted="true"]');
    const outline = stump.locator('[data-part="highlight"]');
    const row1 = list(page).locator("li").first().getByRole("link");
    await expect(highlighted).toHaveCount(0);

    await row1.hover();
    await expect(highlighted).toHaveCount(1);
    await expect(highlighted).toHaveAttribute("data-ring", "1");
    await expect(outline).toHaveCSS("stroke", "rgb(52, 72, 42)");
    await expect(outline).toHaveCSS("stroke-width", "3px");
    await page.mouse.move(DESKTOP.width - 5, DESKTOP.height - 5);
    await expect(highlighted).toHaveCount(0);
    await expect(outline).toHaveCount(0);

    await row1.focus();
    await expect(highlighted).toHaveCount(1);
    await expect(highlighted).toHaveAttribute("data-ring", "1");
    await row1.blur();
    await expect(highlighted).toHaveCount(0);
  });

  test("a row's outline is gone after opening it and coming back", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await openPage(page, "/kurs");
    await ringStates(page);
    const highlighted = stumpIn(page, "main").locator(
      '[data-highlighted="true"]',
    );
    const row1 = list(page).locator("li").first().getByRole("link");
    // The route is kept hidden, not unmounted, and must clear the outline
    // itself (CourseOverview's clear-on-hide effect). So no other path may
    // clear it here: a synthetic mouseover instead of the real pointer
    // (Chrome sends mouseleave when a hovered element is hidden), and a click
    // that neither focuses the row nor moves the mouse (no blur).
    await page.mouse.move(DESKTOP.width - 5, DESKTOP.height - 5);
    await row1.dispatchEvent("mouseover");
    await expect(highlighted).toHaveCount(1);
    await row1.evaluate((el) => (el as HTMLElement).click());
    await expect(page).toHaveURL(
      new RegExp(`/kurs/${steps[0].id}$`),
      NAVIGATION,
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      steps[0].title,
    );
    await page
      .getByRole("banner")
      .getByRole("link", { name: "‹ Innhold" })
      .evaluate((el) => (el as HTMLElement).click());
    await expect(page).toHaveURL(/\/kurs$/, NAVIGATION);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Innhold");
    await ringStates(page);
    await expect(highlighted).toHaveCount(0);
    await expect(
      stumpIn(page, "main").locator('[data-part="highlight"]'),
    ).toHaveCount(0);
  });

  test("hovering a locked row outlines its ring", async ({ page }) => {
    test.skip(N < 2, NEEDS_RING_2);
    await page.setViewportSize(DESKTOP);
    await openPage(page, "/kurs");
    await ringStates(page);
    await list(page).locator("li").nth(1).getByRole("button").hover();
    const highlighted = stumpIn(page, "main").locator(
      '[data-highlighted="true"]',
    );
    await expect(highlighted).toHaveCount(1);
    await expect(highlighted).toHaveAttribute("data-ring", "2");
  });
});

test.describe("status only", () => {
  test.use({ viewport: DESKTOP });

  for (const url of ["/", "/kurs", `/kurs/${steps[0].id}`]) {
    test(`${url}: Tab never lands in the stump, and its text is there once`, async ({
      page,
    }) => {
      await openPage(page, url);
      const stump = page.getByTestId("stump");
      await expect(stump).toHaveCount(1);
      await expect(stump).not.toHaveAttribute("data-pending", "true");
      await expect(stump.locator("a, button, [tabindex], [role]")).toHaveCount(
        0,
      );
      await expect(stump.locator("svg")).toHaveAttribute("aria-hidden", "true");
      await expect(stump.locator("svg")).not.toHaveAttribute("tabindex");

      const text = await page.evaluate(() => document.body.textContent ?? "");
      expect(text.match(/ringer er fylt/g)).toHaveLength(1);
      expect(text).toMatch(TEXT_EQUIVALENT);
      await expect(stump).toContainText(TEXT_EQUIVALENT);

      // Start at the top and Tab through the whole page.
      await page.evaluate(() => {
        const start = document.createElement("span");
        start.tabIndex = -1;
        document.body.prepend(start);
        start.focus();
      });
      let reachedFooter = false;
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        const where = await page.evaluate(() => {
          const el = document.activeElement;
          return {
            inStump: !!el?.closest('[data-testid="stump"]'),
            landmark: el?.closest("header, main, footer")?.tagName,
          };
        });
        expect(where.inStump).toBe(false);
        if (where.landmark === "FOOTER") {
          reachedFooter = true;
          break;
        }
      }
      expect(reachedFooter).toBe(true);
    });
  }
});

test.describe("mini stump in the step header", () => {
  test("a fresh context shows ring 1 current, 32 px, after n/N", async ({
    page,
  }) => {
    await openPage(page, `/kurs/${steps[0].id}`);
    const mini = stumpIn(page, "banner");
    await expect(mini).toHaveAttribute("data-size", "mini");
    expect(await ringStates(page, "banner")).toEqual(freshStates());
    const svg = (await mini.locator("svg").boundingBox())!;
    expect(svg.width).toBeCloseTo(32, 0);
    expect(svg.height).toBeCloseTo(32, 0);
    await expect(mini).toContainText(
      `0 av ${N} ringer er fylt. Quiz låst. Felthjelper låst.`,
    );
    await expect(page.getByRole("main").getByTestId("stump")).toHaveCount(0);

    // After "n/N": later in the DOM and to the right of it.
    const count = page.getByRole("banner").getByText(`1/${N}`, { exact: true });
    await expect(count).toBeVisible();
    const after = await count.evaluate((el) => {
      const stump = document.querySelector(
        'header [data-testid="stump"]',
      ) as Element;
      return !!(
        el.compareDocumentPosition(stump) & Node.DOCUMENT_POSITION_FOLLOWING
      );
    });
    expect(after).toBe(true);
    const countBox = (await count.boundingBox())!;
    expect(svg.x).toBeGreaterThanOrEqual(countBox.x + countBox.width);
  });

  for (const scale of ["100%", "200%"]) {
    test(`no sideways scroll at 360 px with ${scale} text, wordmark in view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await openPage(page, `/kurs/${steps[0].id}`);
      await page.addStyleTag({
        content: `html { font-size: ${scale} !important; }`,
      });
      await expect(stumpIn(page, "banner")).toBeVisible();
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      const wordmark = (await page
        .getByRole("banner")
        .getByRole("link", { name: "Felleklar" })
        .boundingBox())!;
      expect(wordmark.x + wordmark.width).toBeLessThanOrEqual(360);
    });
  }
});
