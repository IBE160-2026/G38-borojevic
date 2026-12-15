import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 2.3 (FR-3, AR7, UX-DR6, DR7, DR15): finishing steps in order,
// rereading them, the Contents rows and the locked step. N is the number of
// content/course files. Tests that need a second step are skipped until
// Story 2.5 adds ring 2; Vitest covers those states with a fake course.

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
const NEEDS_RING_2 = "needs ring 2 (Story 2.5)";

/** Load a page with api down: the course must work without it. */
async function openPage(page: Page, url: string) {
  await page.route("**/api/status", (route) => route.abort());
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

const stored = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), KEY);

/** Store progress with these step ids done, then reload. */
async function seed(page: Page, ids: string[], url = "/kurs") {
  await openPage(page, url);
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
  await page.reload();
  await page.waitForLoadState("networkidle");
}

const contents = (page: Page) =>
  page.getByRole("main").getByRole("list").first();
const ringName = (n: number) => new RegExp(`Ring ${n}(?!\\d)`);

test("a fresh context works through every step in order with api down", async ({
  page,
}) => {
  // Walks all N steps (13 since Story 2.6), each a dev-server page load.
  test.setTimeout(90_000);
  await openPage(page, "/kurs");
  expect(await stored(page)).toBeNull();
  await contents(page)
    .getByRole("link", { name: /du er her/ })
    .click();

  for (const [index, step] of steps.entries()) {
    await expect(page).toHaveURL(new RegExp(`/kurs/${step.id}$`));
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(step.title);
    await expect(h1).toBeFocused();
    const isLast = index === N - 1;
    const finish = page
      .getByRole("main")
      .getByRole("button", { name: isLast ? "Ferdig" : "Ferdig, neste ring" });
    await expect(finish).toHaveCount(1);
    await finish.click();
  }

  // The last "Ferdig" opens the Quiz (S3, Story 3.2).
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz");
  await expect(
    page.getByRole("main").getByRole("button", { name: "Start quizen" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("main").getByRole("button", { name: "Start quizen" }),
  ).toBeVisible();
  await openPage(page, "/kurs");
  const value = JSON.parse((await stored(page))!);
  expect(value.version).toBe(1);
  expect(value.completedStepIds).toEqual(steps.map((step) => step.id));
  await expect(contents(page).getByText("Les igjen")).toHaveCount(N);
});

test("rereading a done step changes nothing in storage", async ({ page }) => {
  await seed(page, [steps[0].id]);
  const before = await stored(page);

  await contents(page)
    .getByRole("link", { name: /Les igjen/ })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`/kurs/${steps[0].id}$`));
  const main = page.getByRole("main");
  await expect(
    main.getByText("Du leser igjen. Fremgangen din endres ikke."),
  ).toBeVisible();
  await expect(main.getByRole("button")).toHaveText([
    "Ferdig, tilbake til Innhold",
  ]);
  await main
    .getByRole("button", { name: "Ferdig, tilbake til Innhold" })
    .click();

  await expect(page).toHaveURL(/\/kurs$/);
  expect(await stored(page)).toBe(before);
});

test("progress survives a reload and a new page, and a new context starts empty", async ({
  page,
  context,
  browser,
}) => {
  await openPage(page, `/kurs/${steps[0].id}`);
  await page
    .getByRole("main")
    .getByRole("button", { name: N === 1 ? "Ferdig" : "Ferdig, neste ring" })
    .click();
  await expect(page).not.toHaveURL(new RegExp(`/kurs/${steps[0].id}$`));

  const done = (p: Page) =>
    contents(p)
      .getByRole("link", { name: /ferdig/ })
      .first();
  await openPage(page, "/kurs");
  await expect(done(page)).toContainText(steps[0].title);
  await page.reload();
  await expect(done(page)).toContainText(steps[0].title);

  const second = await context.newPage();
  await openPage(second, "/kurs");
  await expect(done(second)).toContainText(steps[0].title);

  const fresh = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
  });
  const other = await fresh.newPage();
  await openPage(other, "/kurs");
  const first = contents(other).getByRole("link").first();
  await expect(first).toContainText("du er her");
  await expect(first).toContainText(steps[0].title);
  await expect(
    contents(other).getByRole("img", { name: "ferdig" }),
  ).toHaveCount(0);
  await fresh.close();
});

test("the Contents rows: order, links, buttons, names and state words", async ({
  page,
}) => {
  // Step 1 done when there is a ring 2; with one ring, a fresh context.
  if (N >= 2) await seed(page, [steps[0].id]);
  else await openPage(page, "/kurs");
  const doneCount = N >= 2 ? 1 : 0;

  const items = page.getByRole("main").locator("ol > li");
  // N steps, the bark row and the core row (Story 4.4).
  await expect(items).toHaveCount(N + 2);
  for (const [index, step] of steps.entries()) {
    const n = index + 1;
    const item = items.nth(index);
    await expect(item).toContainText(step.title);
    await expect(item).toContainText(`Ring ${n}`);

    if (index < doneCount) {
      const link = item.getByRole("link");
      await expect(link).toHaveAttribute("href", `/kurs/${step.id}`);
      await expect(link).toHaveAccessibleName(
        new RegExp(`ferdig.*${step.title}.*Ring ${n}`),
      );
      await expect(link.getByRole("img", { name: "ferdig" })).toHaveCount(1);
      await expect(link).toContainText("Les igjen");
    } else if (index === doneCount) {
      const link = item.getByRole("link");
      await expect(link).toHaveAttribute("href", `/kurs/${step.id}`);
      await expect(link).toHaveAccessibleName(
        new RegExp(`${step.title}.*Ring ${n}.*du er her`),
      );
      await expect(link.getByText("du er her")).toHaveCSS(
        "font-family",
        /Bradley Hand|Segoe Print|Comic Sans|cursive/,
      );
    } else {
      const button = item.getByRole("button");
      await expect(button).toHaveAttribute("type", "button");
      await expect(button).not.toHaveAttribute("href");
      await expect(button).toHaveAccessibleName(
        new RegExp(`låst.*${step.title}.*Ring ${n}`),
      );
      await expect(item.getByRole("link")).toHaveCount(0);
    }
  }

  const hrefs = await page
    .locator("a[href]")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  for (const step of steps.slice(doneCount + 1)) {
    expect(hrefs).not.toContain(`/kurs/${step.id}`);
  }
  const notice = page
    .getByRole("main")
    .getByText(/Fremgangen lagres bare i denne nettleseren/);
  await expect(notice).toBeVisible();
  // Story 2.4: the same notice as on /, with every reason progress is gone.
  await expect(notice).toContainText("sletter nettleserdata");
  await expect(notice).toContainText("nullstille fremgangen");
});

test("a locked step URL shows the LockState and nothing of the step", async ({
  page,
}) => {
  test.skip(N < 2, NEEDS_RING_2);
  await openPage(page, `/kurs/${steps[1].id}`);
  const main = page.getByRole("main");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText(steps[1].title);
  await expect(h1).toBeFocused();
  await expect(main.getByText("Ta stegene i rekkefølge.")).toBeVisible();
  await expect(main.getByRole("img", { name: "Låst" })).toBeVisible();
  const resume = main.getByRole("link", { name: "Fortsett: ring 1" });
  await expect(resume).toHaveAttribute("href", `/kurs/${steps[0].id}`);
  await expect(main.locator("img")).toHaveCount(0);
  await expect(main.locator('a[href^="/kilder"]')).toHaveCount(0);
  await expect(main.getByRole("button")).toHaveCount(0);

  await resume.click();
  await expect(page).toHaveURL(new RegExp(`/kurs/${steps[0].id}$`));
});

test("tapping a locked row keeps the URL and says why", async ({ page }) => {
  test.skip(N < 2, NEEDS_RING_2);
  await openPage(page, "/kurs");
  const row = contents(page).getByRole("button", { name: ringName(2) });
  await row.click();
  await expect(page).toHaveURL(/\/kurs$/);
  const noteId = await row.getAttribute("aria-describedby");
  const note = page.locator(`[id="${noteId}"]`);
  await expect(note).toHaveText("Ta stegene i rekkefølge.");
  await expect(note).toHaveAttribute("aria-live", "polite");
  await expect(row).toHaveAccessibleDescription("Ta stegene i rekkefølge.");

  // Leaving and coming back clears the note (the list stays mounted, hidden).
  await contents(page)
    .getByRole("link", { name: ringName(1) })
    .click();
  await expect(page).toHaveURL(new RegExp(`/kurs/${steps[0].id}$`));
  await page
    .getByRole("banner")
    .getByRole("link", { name: "‹ Innhold" })
    .click();
  await expect(page).toHaveURL(/\/kurs$/);
  await expect(contents(page).getByText("du er her")).toBeVisible();
  await expect(note).toHaveText("");
});

test("a double click on Ferdig, neste ring lands on ring 2", async ({
  page,
}) => {
  test.skip(N < 2, NEEDS_RING_2);
  await openPage(page, `/kurs/${steps[0].id}`);
  await page
    .getByRole("main")
    .getByRole("button", { name: "Ferdig, neste ring" })
    .dblclick();
  await expect(page).toHaveURL(new RegExp(`/kurs/${steps[1].id}$`));
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText(steps[1].title);
  await expect(h1).toBeFocused();
  const value = JSON.parse((await stored(page))!);
  expect(value.completedStepIds).toEqual([steps[0].id]);
});

test("a done step stored after an undone one stays locked (order wins)", async ({
  page,
}) => {
  test.skip(N < 3, "needs ring 3 (Story 2.5)");
  await seed(page, [steps[0].id, steps[2].id]);
  await expect(
    contents(page).getByRole("link", { name: /du er her/ }),
  ).toContainText(steps[1].title);
  await expect(
    contents(page).getByRole("button", { name: ringName(3) }),
  ).toBeVisible();
});

test("corrupt or old stored data reads as a fresh browser", async ({
  page,
}) => {
  for (const raw of ["{bad", JSON.stringify({ version: 0 })]) {
    await openPage(page, "/kurs");
    await page.evaluate(
      ([key, value]) => localStorage.setItem(key, value),
      [KEY, raw],
    );
    await page.reload();
    const first = contents(page).getByRole("link").first();
    await expect(first).toContainText("du er her");
    await expect(first).toContainText(steps[0].title);
    await expect(contents(page).getByText("Les igjen")).toHaveCount(0);
  }
});

test("with storage blocked, Ferdig still opens the next step", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const fail = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await openPage(page, `/kurs/${steps[0].id}`);
  await page
    .getByRole("main")
    .getByRole("button", { name: N === 1 ? "Ferdig" : "Ferdig, neste ring" })
    .click();
  await expect(page).toHaveURL(
    N === 1 ? /\/quiz$/ : new RegExp(`/kurs/${steps[1].id}$`),
  );
  if (N === 1) {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz");
  } else {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      steps[1].title,
    );
  }
  expect(errors).toEqual([]);
});

test("another tab's progress shows without a reload", async ({ context }) => {
  const list = await context.newPage();
  await openPage(list, "/kurs");
  await expect(contents(list).getByText("du er her")).toHaveCount(1);

  const step = await context.newPage();
  await openPage(step, `/kurs/${steps[0].id}`);
  await step
    .getByRole("main")
    .getByRole("button", { name: N === 1 ? "Ferdig" : "Ferdig, neste ring" })
    .click();

  await expect(contents(list).getByText("Les igjen")).toHaveCount(1);
});

test.describe("keyboard and reflow on /kurs", () => {
  test("TopNav reads Kurs, Quiz, Felthjelper, Kilder, Om innholdet and Tab reaches every row", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await openPage(page, "/kurs");
    const nav = page.getByRole("navigation", { name: "Hovedmeny" });
    await expect(nav.getByRole("link")).toHaveText([
      "Kurs",
      "Quiz",
      "Felthjelper",
      "Kilder",
      "Om innholdet",
    ]);
    await expect(nav.getByRole("link", { name: "Kurs" })).toHaveAttribute(
      "href",
      "/kurs",
    );
    await expect(contents(page).getByText("du er her")).toBeVisible();

    const reached: { text: string; outline: string; height: number }[] = [];
    for (let i = 0; i < N + 10; i++) {
      await page.keyboard.press("Tab");
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          landmark: el.closest("header, main, footer")?.tagName.toLowerCase(),
          text: el.textContent?.replace(/\s+/g, " ").trim() ?? "",
          outline: `${style.outlineWidth} ${style.outlineStyle}`,
          height: el.getBoundingClientRect().height,
        };
      });
      if (state.landmark === "footer") break;
      if (state.landmark === "main") reached.push(state);
    }
    // N step rows, then the bark row (Story 3.2) and the core row (Story 4.4).
    expect(reached).toHaveLength(N + 2);
    expect(reached[N].text).toContain("Barken: quizen");
    expect(reached[N + 1].text).toContain("Kjernen: felthjelperen");
    for (const [index, state] of reached.slice(0, N).entries()) {
      expect(state.text).toContain(steps[index].title);
      expect(state.text).toContain(`Ring ${index + 1}`);
      expect(state.outline, state.text).toBe("2px solid");
      expect(state.height, state.text).toBeGreaterThanOrEqual(48);
    }
  });

  test("/kurs has no sideways scroll at 360 px with 200 % text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openPage(page, "/kurs");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(contents(page).getByText("du er her")).toBeVisible();
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
});
