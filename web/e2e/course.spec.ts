import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 2.2 (FR-1, FR-2, UX-DR8, DR9, AR8): reading one Course Step, and the
// /kurs list it links back to (rows and progress: progress.spec.ts). N is the number of content/course files,
// never a fixed number. /api/status is mocked so the badge does not matter.

type Step = {
  id: string;
  order: number;
  title: string;
  illustrationAlt: string;
  sourceIds: string[];
  keyValues: { value: string; caption: string }[];
};
type Source = { id: string; publisher: string; date: string | null };

const contentDir = new URL("../../content/", import.meta.url);
const courseDir = new URL("course/", contentDir);
const files = readdirSync(fileURLToPath(courseDir)).filter((name) =>
  name.endsWith(".md"),
);
const steps = files
  .map((name) => {
    const text = readFileSync(fileURLToPath(new URL(name, courseDir)), "utf-8");
    return parse(text.split(/^---\s*$/m)[1]) as Step;
  })
  .sort((a, b) => a.order - b.order);
const sources = JSON.parse(
  readFileSync(fileURLToPath(new URL("sources.json", contentDir)), "utf-8"),
) as Source[];

const N = files.length;
const ring1 = steps.find((step) => step.id === "step-verneutstyr")!;
const STEP_URL = "/kurs/step-verneutstyr";
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };

const year = (source: Source) => source.date?.slice(0, 4) ?? "uten dato";
const sourceOf = (id: string) => sources.find((source) => source.id === id)!;

type Mode = "demo" | "down";

/** Load a page and wait until the status call has been answered. */
async function openPage(page: Page, mode: Mode, url: string) {
  await page.route("**/api/status", (route) =>
    mode === "down"
      ? route.abort()
      : route.fulfill({ json: { mode, promptVersion: 1, model: null } }),
  );
  const statusCall = page.waitForRequest("**/api/status");
  await page.goto(url);
  await statusCall;
  await page.waitForLoadState("networkidle");
}

test.describe("the step page with api down", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, "down", STEP_URL);
  });

  test("has one h1, the step title, and it has focus", async ({ page }) => {
    await expect(page).toHaveTitle(`${ring1.title} – Felleklar`);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(ring1.title);
    await expect(h1).toBeFocused();
  });

  test('the header has "‹ Innhold" to /kurs and 1/N, read as "Steg 1 av N"', async ({
    page,
  }) => {
    const header = page.getByRole("banner");
    const back = header.getByRole("link", { name: "‹ Innhold" });
    await expect(back).toHaveAttribute("href", "/kurs");
    await expect(
      header.locator('[aria-hidden="true"]', { hasText: "/" }),
    ).toHaveText(`1/${N}`);
    await expect(header.locator(".sr-only", { hasText: "Steg" })).toHaveText(
      `Steg 1 av ${N}`,
    );
  });

  test("the illustration has the alt text, loads and sits in a rounded.lg frame", async ({
    page,
  }) => {
    const img = page.getByRole("main").getByRole("img");
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute("alt", ring1.illustrationAlt);
    const src = (await img.getAttribute("src"))!;
    expect(src).toBe("/content/images/verneutstyr.svg");
    expect((await page.request.get(src)).status()).toBe(200);
    expect(
      await img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
    await expect(img.locator("..")).toHaveClass(/(?:^|\s)rounded-lg(?:\s|$)/);
    await expect(img.locator("..")).toHaveCSS("border-radius", "16px");
  });

  test("each key value is a serif number over its caption, and is in the body", async ({
    page,
  }) => {
    const main = page.getByRole("main");
    const body = (await main.locator("article > div > p").allInnerTexts()).join(
      " ",
    );
    for (const { value, caption } of ring1.keyValues) {
      const number = main.getByText(value, { exact: true });
      const text = main.getByText(caption, { exact: true });
      await expect(number).toHaveCSS("font-family", /Georgia/);
      await expect(number).toHaveCSS("font-size", "22px");
      await expect(text).toHaveCSS("font-size", "13px");
      const a = (await number.boundingBox())!;
      const b = (await text.boundingBox())!;
      expect(b.y).toBeGreaterThanOrEqual(a.y + a.height - 1);
      expect(body.toLowerCase()).toContain(value.toLowerCase());
    }
  });

  test('one "Kilde: Publisher Year ›" link per source, to /kilder#kilde-<id>', async ({
    page,
  }) => {
    const links = page.getByRole("main").getByRole("link");
    await expect(links).toHaveCount(ring1.sourceIds.length);
    for (const [index, id] of ring1.sourceIds.entries()) {
      const source = sourceOf(id);
      const link = links.nth(index);
      await expect(link).toHaveAttribute("href", `/kilder#kilde-${id}`);
      await expect(link).toHaveText(
        `Kilde: ${source.publisher} ${year(source)} ›`,
      );
      await expect(link).toHaveAccessibleName(
        `Kilde: ${source.publisher} ${year(source)}`,
      );
    }
  });

  test("no raw HTML and no exclamation mark in the step", async ({ page }) => {
    const text = await page.getByRole("main").innerText();
    expect(text).not.toContain("!");
    expect(text).not.toContain("<");
  });
});

test("back from a source link keeps the scroll position", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openPage(page, "demo", STEP_URL);
  const link = page.getByRole("main").getByRole("link").first();
  await link.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -40));
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(100);

  await link.click();
  await expect(page).toHaveURL(
    new RegExp(`/kilder#kilde-${ring1.sourceIds[0]}$`),
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Kilder og om innholdet",
  );
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${STEP_URL}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ring1.title);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThanOrEqual(before - 2);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(
    before + 2,
  );
});

test("/kurs lists the steps in order in an <ol>, and the current row opens ring 1", async ({
  page,
}) => {
  await openPage(page, "demo", "/kurs");
  await expect(page).toHaveTitle("Innhold – Felleklar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Innhold");
  // A fresh context: ring 1 is the current row, every later row is locked.
  const items = page.getByRole("main").locator("ol > li");
  // N steps, then the bark row (Story 3.2) and the core row (Story 4.4).
  await expect(items).toHaveCount(N + 2);
  for (const [index, step] of steps.entries()) {
    await expect(items.nth(index)).toContainText(step.title);
  }
  await expect(items.nth(N)).toContainText("Barken: quizen");
  await expect(items.nth(N).getByRole("link")).toHaveAttribute("href", "/quiz");
  const first = items.first().getByRole("link");
  await expect(first).toHaveAttribute("href", `/kurs/${steps[0].id}`);
  await expect(first).toContainText("du er her");
  await expect(items.nth(N + 1)).toContainText("Kjernen: felthjelperen");
  await expect(items.nth(N + 1).getByRole("link")).toHaveAttribute(
    "href",
    "/felthjelper",
  );
  await expect(page.getByRole("main").getByRole("link")).toHaveCount(3);

  await first.click();
  await expect(page).toHaveURL(new RegExp(`/kurs/${steps[0].id}$`));
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText(steps[0].title);
  // In-app navigation moves focus to the new step's heading too.
  await expect(h1).toBeFocused();
  await page
    .getByRole("banner")
    .getByRole("link", { name: "‹ Innhold" })
    .click();
  await expect(page).toHaveURL(/\/kurs$/);
});

test("an unknown step id is a 404", async ({ page }) => {
  // The first not-found render is slow (about 20 s alone on macOS 12), and it
  // timed out under the full parallel suite. Triple the timeout.
  test.slow();
  await page.route("**/api/status", (route) => route.abort());
  const response = await page.goto("/kurs/step-nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Fant ikke siden",
  );
});

test("the step page reflows at 360 px with 200 % text", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openPage(page, "demo", STEP_URL);
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const { scrollWidth, clientWidth, rootFontSize } = await page.evaluate(
    () => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
    }),
  );
  expect(rootFontSize).toBe("32px");
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test("Tab from the top reaches the skip link, ‹ Innhold, the source links and the finish button in order", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openPage(page, "demo", STEP_URL);
  // Start from the top of the document: the h1 has focus after load.
  await page.evaluate(() => {
    const start = document.createElement("span");
    start.tabIndex = -1;
    document.body.prepend(start);
    start.focus();
  });

  const reached: { text: string; href: string | null; outline: string }[] = [];
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      return {
        landmark: el.closest("header, main, footer")?.tagName.toLowerCase(),
        text: el.textContent?.trim() ?? "",
        href: el.getAttribute("href"),
        outline: `${style.outlineWidth} ${style.outlineStyle}`,
      };
    });
    if (state.landmark === "footer") break;
    reached.push(state);
  }

  expect(reached[0].text).toBe("Hopp til innholdet");
  expect(reached[1].text).toBe("‹ Innhold");
  const sourceHrefs = ring1.sourceIds.map((id) => `/kilder#kilde-${id}`);
  const hrefs = reached.map((state) => state.href);
  expect(hrefs.filter((href) => href?.startsWith("/kilder#kilde-"))).toEqual(
    sourceHrefs,
  );
  // Reading order: the source links come after everything in the header,
  // then the step's one primary action ends the step.
  expect(hrefs.slice(-sourceHrefs.length - 1, -1)).toEqual(sourceHrefs);
  expect(reached.at(-1)!.text).toBe(N === 1 ? "Ferdig" : "Ferdig, neste ring");
  expect(reached.at(-1)!.href).toBeNull();
  for (const state of reached)
    expect(state.outline, state.text).toBe("2px solid");
});

for (const [name, viewport] of [
  ["desktop", DESKTOP],
  ["phone", PHONE],
] as const) {
  test(`every visible link on the step page is at least 48 × 48 px at ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openPage(page, "demo", STEP_URL);
    const targets = page.locator("header a, main a, footer a");
    const count = await targets.count();
    expect(count).toBeGreaterThan(ring1.sourceIds.length);
    for (let i = 0; i < count; i++) {
      const target = targets.nth(i);
      if (!(await target.isVisible())) continue;
      const box = await target.boundingBox();
      const label = await target.innerText();
      expect(box?.height, label).toBeGreaterThanOrEqual(48);
      expect(box?.width, label).toBeGreaterThanOrEqual(48);
    }
  });
}
