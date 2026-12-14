import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

// Story 1.4 (FR-2, UX-DR31, DR3): the Kilder / Om innholdet page.
// /api/status is mocked so the badge does not depend on the real api mode.

type Source = {
  id: string;
  title: string;
  publisher: string;
  date: string | null;
  url: string;
  group: string;
};

const sources = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../content/sources.json", import.meta.url)),
    "utf-8",
  ),
) as Source[];
const groups = [...new Set(sources.map((s) => s.group))];

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const BADGE_TEXT = "DEMO · uten KI-nøkkel";
const LINK_SUFFIX = " (åpner kildens nettsted)";

type Mode = "demo" | "down";

async function mockStatus(page: Page, mode: Mode) {
  await page.route("**/api/status", (route) =>
    mode === "down"
      ? route.abort()
      : route.fulfill({ json: { mode, promptVersion: 1, model: null } }),
  );
}

/** Load a page and wait until the status call has been answered. */
async function openPage(page: Page, mode: Mode, url: string) {
  await mockStatus(page, mode);
  const statusCall = page.waitForRequest("**/api/status");
  await page.goto(url);
  await statusCall;
  await page.waitForLoadState("networkidle");
}

const year = (source: Source) => source.date?.slice(0, 4) ?? "uten dato";

test.describe("content", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, "demo", "/kilder");
  });

  test("has the title, one h1, then Om innholdet and one h2 per group", async ({
    page,
  }) => {
    await expect(page).toHaveTitle("Kilder og om innholdet – Felleklar");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Kilder og om innholdet",
    );
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      "Om innholdet",
      ...groups,
    ]);
  });

  test("Om innholdet states self-review, kursbevis and the course", async ({
    page,
  }) => {
    const about = page.locator("#om-innholdet");
    await expect(about.getByRole("heading", { level: 2 })).toHaveText(
      "Om innholdet",
    );
    await expect(about).toContainText("egenkontroll");
    await expect(about).toContainText("ikke et kursbevis");
    await expect(about).toContainText("Skogkurs");
  });

  test("lists every source with a stable anchor in kilder.md order", async ({
    page,
  }) => {
    const entries = page.locator("main li[id^='kilde-']");
    await expect(entries).toHaveCount(sources.length);
    expect(await entries.evaluateAll((els) => els.map((el) => el.id))).toEqual(
      sources.map((s) => `kilde-${s.id}`),
    );
  });

  test("each entry links its title and shows publisher and year", async ({
    page,
  }) => {
    for (const source of sources) {
      const entry = page.locator(`[id="kilde-${source.id}"]`);
      const link = entry.getByRole("link");
      await expect(link).toHaveAccessibleName(source.title + LINK_SUFFIX);
      await expect(link).toHaveAttribute("href", source.url);
      await expect(entry).toContainText(
        `${source.publisher} · ${year(source)}`,
      );
    }
    // Sources without a date say so instead of a year.
    await expect(page.locator('[id="kilde-SVV"]')).toContainText("uten dato");
  });
});

test("a #kilde-<id> link highlights its entry", async ({ page }) => {
  await openPage(page, "demo", "/kilder#kilde-GRL");
  await expect(page.locator('[id="kilde-GRL"]')).toHaveCSS(
    "background-color",
    "rgb(241, 220, 166)",
  );
  await expect(page.locator('[id="kilde-VRL"]')).not.toHaveCSS(
    "background-color",
    "rgb(241, 220, 166)",
  );
});

test("api down: the page renders fully, no badge, no error", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await openPage(page, "down", "/kilder");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Kilder og om innholdet",
  );
  await expect(page.locator("#om-innholdet")).toBeVisible();
  await expect(page.locator("main li[id^='kilde-']")).toHaveCount(
    sources.length,
  );
  await expect(page.getByText(BADGE_TEXT)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test.describe("reaching the page", () => {
  test("TopNav Om innholdet leads to #om-innholdet", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await openPage(page, "demo", "/");
    await page
      .getByRole("navigation", { name: "Hovedmeny" })
      .getByRole("link", { name: "Om innholdet" })
      .click();
    await expect(page).toHaveURL(/\/kilder#om-innholdet$/);
    await expect(page.locator("#om-innholdet")).toBeInViewport();
  });

  test("the footer link leads to the page with Om innholdet in view", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await openPage(page, "demo", "/");
    // Keyboard, not a click: in `next dev` the Next.js dev-tools badge sits
    // over the footer link at the bottom left of a phone viewport.
    const footerLink = page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Kilder og om innholdet" });
    await footerLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/kilder$/);
    await expect(
      page.locator("#om-innholdet").getByRole("heading", { level: 2 }),
    ).toBeInViewport();
  });

  // #36: pages compose their own AppShell, so client navigation remounts the
  // DEMO badge. It must reuse the first status result, not call api again.
  test("client navigation to Kilder calls /api/status once and keeps the badge (#36)", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    let statusCalls = 0;
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/status") statusCalls++;
    });
    await openPage(page, "demo", "/");
    const badge = page.getByRole("banner").getByTestId("demo-badge");
    await expect(badge).toBeVisible();
    // Survives a client navigation, not a full page load.
    await page.evaluate(() => {
      (window as unknown as { felleklarMark: boolean }).felleklarMark = true;
    });

    await page
      .getByRole("navigation", { name: "Hovedmeny" })
      .getByRole("link", { name: "Kilder" })
      .click();
    await expect(page).toHaveURL(/\/kilder$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Kilder og om innholdet",
    );
    await expect(badge).toBeVisible();
    await page.waitForLoadState("networkidle");

    expect(
      await page.evaluate(
        () =>
          (window as unknown as { felleklarMark?: boolean }).felleklarMark ===
          true,
      ),
    ).toBe(true);
    expect(statusCalls).toBe(1);
  });
});

test("Tab reaches every link in main, in order, between nav and footer", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openPage(page, "demo", "/kilder");
  const expected = await page
    .locator("main a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(expected).toHaveLength(sources.length);

  const reached: (string | null)[] = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return {
        landmark: el.closest("header, main, footer")?.tagName.toLowerCase(),
        href: el.getAttribute("href"),
        outline: getComputedStyle(el).outlineStyle,
      };
    });
    if (state.landmark === "footer") break;
    if (state.landmark === "main") {
      expect(state.outline).toBe("solid");
      reached.push(state.href);
    }
  }
  expect(reached).toEqual(expected);
});

for (const [name, viewport] of [
  ["desktop", DESKTOP],
  ["phone", PHONE],
] as const) {
  test(`every visible link on /kilder is at least 48 × 48 px at ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openPage(page, "demo", "/kilder");
    const targets = page.locator("header a, main a, footer a");
    const count = await targets.count();
    expect(count).toBeGreaterThan(sources.length);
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

test("/kilder reflows at 360 px with 200 % text", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openPage(page, "demo", "/kilder");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expect(page.getByTestId("demo-badge")).toBeVisible();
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
