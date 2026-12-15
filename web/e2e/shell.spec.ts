import { expect, test, type Page } from "@playwright/test";

// Story 1.3 (UX-DR2, 4, 26, 33, NFR12): the app shell on every screen.
// /api/status is mocked so the badge does not depend on the real api mode.

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const BADGE_TEXT = "DEMO · uten KI-nøkkel";

type Mode = "demo" | "live" | "down" | "error";

async function mockStatus(page: Page, mode: Mode) {
  await page.route("**/api/status", (route) => {
    if (mode === "down") return route.abort();
    if (mode === "error") {
      return route.fulfill({
        status: 500,
        json: { error: { code: "INTERNAL", message: "Noe gikk galt." } },
      });
    }
    return route.fulfill({
      json: {
        mode,
        promptVersion: 1,
        model: mode === "live" ? "test/model" : null,
      },
    });
  });
}

/** Load a page and wait until the status call has been answered. */
async function openPage(page: Page, mode: Mode, url: string) {
  await mockStatus(page, mode);
  const statusCall = page.waitForRequest("**/api/status");
  await page.goto(url);
  await statusCall;
  await page.waitForLoadState("networkidle");
}

const openStart = (page: Page, mode: Mode) => openPage(page, mode, "/");
const NOT_FOUND_URL = "/finnes-ikke";

test.describe("DEMO badge", () => {
  test("demo mode shows the badge in the header", async ({ page }) => {
    await openStart(page, "demo");
    const badge = page.getByRole("banner").getByTestId("demo-badge");
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText(BADGE_TEXT);
    // Ink pill with path-sand text.
    await expect(badge).toHaveCSS("background-color", "rgb(43, 33, 24)");
    await expect(badge).toHaveCSS("color", "rgb(241, 220, 166)");
  });

  test("live mode shows no badge", async ({ page }) => {
    await openStart(page, "live");
    await expect(page.getByText(BADGE_TEXT)).toHaveCount(0);
  });

  for (const mode of ["down", "error"] as const) {
    test(`api ${mode === "down" ? "down" : "returns 500"}: page renders, no badge, no error`, async ({
      page,
    }) => {
      const errors: Error[] = [];
      page.on("pageerror", (error) => errors.push(error));
      await openStart(page, mode);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Lær å felle et tre, ring for ring.",
      );
      await expect(page.getByText(BADGE_TEXT)).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }
});

for (const [name, viewport] of [
  ["desktop", DESKTOP],
  ["phone", PHONE],
] as const) {
  test.describe(`shell at ${name} (${viewport.width} px)`, () => {
    test.use({ viewport });

    test("has banner, main, contentinfo and one h1", async ({ page }) => {
      await openStart(page, "demo");
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(
        page.getByRole("banner").getByRole("link", { name: "Felleklar" }),
      ).toHaveAttribute("href", "/");
    });

    test("has no menu button and the footer links to /kilder", async ({
      page,
    }) => {
      await openStart(page, "demo");
      await expect(page.getByRole("banner").getByRole("button")).toHaveCount(0);
      const footerLink = page
        .getByRole("contentinfo")
        .getByRole("link", { name: "Kilder og om innholdet" });
      await expect(footerLink).toBeVisible();
      await expect(footerLink).toHaveAttribute("href", "/kilder");
    });

    for (const url of ["/", NOT_FOUND_URL]) {
      test(`every visible link or button on ${url} is at least 48 × 48 px`, async ({
        page,
      }) => {
        await openPage(page, "demo", url);
        const targets = page.locator(
          "header a, header button, main a, main button, footer a, footer button",
        );
        const count = await targets.count();
        expect(count).toBeGreaterThan(0);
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
  });
}

test.describe("TopNav", () => {
  test("shows Kurs, Quiz, Felthjelper, Kilder and Om innholdet on desktop", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await openStart(page, "demo");
    const nav = page.getByRole("navigation", { name: "Hovedmeny" });
    await expect(nav).toBeVisible();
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
    await expect(nav.getByRole("link", { name: "Kilder" })).toHaveAttribute(
      "href",
      "/kilder",
    );
    await expect(
      nav.getByRole("link", { name: "Om innholdet" }),
    ).toHaveAttribute("href", "/kilder#om-innholdet");
  });

  test("is hidden on phone", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openStart(page, "demo");
    await expect(
      page.getByRole("navigation", { name: "Hovedmeny" }),
    ).toBeHidden();
  });
});

test.describe("keyboard", () => {
  test.use({ viewport: DESKTOP });

  async function focused(page: Page) {
    return page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      // Buttons fade their colours (transition-colors), the focus outline
      // too: read the end state, not a frame in between.
      el.getAnimations().forEach((animation) => animation.finish());
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      return {
        text: el.textContent?.trim(),
        landmark: el.closest("header, main, footer")?.tagName.toLowerCase(),
        outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
        offset: style.outlineOffset,
        height: box.height,
      };
    });
  }

  type Step = { text: string; landmark: string | undefined };

  async function expectTabOrder(page: Page, expected: Step[]) {
    for (const step of expected) {
      await page.keyboard.press("Tab");
      const state = await focused(page);
      expect(state.text).toBe(step.text);
      expect(state.landmark).toBe(step.landmark);
      expect(state.outline).toBe("2px solid rgb(43, 33, 24)");
      expect(state.offset).toBe("2px");
      expect(state.height).toBeGreaterThanOrEqual(48);
    }
  }

  const headerSteps: Step[] = [
    { text: "Hopp til innholdet", landmark: undefined },
    { text: "Felleklar", landmark: "header" },
    { text: "Kurs", landmark: "header" },
    { text: "Quiz", landmark: "header" },
    { text: "Felthjelper", landmark: "header" },
    { text: "Kilder", landmark: "header" },
    { text: "Om innholdet", landmark: "header" },
  ];
  const footerStep: Step = {
    text: "Kilder og om innholdet",
    landmark: "footer",
  };

  test("Tab order is skip link, wordmark, nav, main, footer with an ink outline", async ({
    page,
  }) => {
    await openStart(page, "demo");
    // A fresh context: "Start kurset" is the landing's one link in main.
    const start = page.getByRole("main").getByRole("link", {
      name: "Start kurset",
    });
    await expect(start).toBeVisible();
    await expectTabOrder(page, [
      ...headerSteps,
      { text: "Start kurset", landmark: "main" },
      footerStep,
    ]);
  });

  test("Tab order reaches a link inside main on the not-found page", async ({
    page,
  }) => {
    await openPage(page, "demo", NOT_FOUND_URL);
    await expectTabOrder(page, [
      ...headerSteps,
      { text: "Til forsiden", landmark: "main" },
      footerStep,
    ]);
  });

  test("the skip link moves focus to main", async ({ page }) => {
    await openStart(page, "demo");
    await expect(
      page.getByRole("main").getByRole("link", { name: "Start kurset" }),
    ).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Hopp til innholdet" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#innhold$/);
    await expect(page.getByRole("main")).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await focused(page)).toMatchObject({
      text: "Start kurset",
      landmark: "main",
    });
  });
});

test("reflows at 360 px with 200 % text and the demo badge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openStart(page, "demo");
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

test("unknown URL shows the not-found page inside the shell", async ({
  page,
}) => {
  await mockStatus(page, "demo");
  const response = await page.goto("/finnes-ikke");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Fant ikke siden",
  );
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Til forsiden" }),
  ).toHaveAttribute("href", "/");
  await expect(page.getByTestId("demo-badge")).toHaveText(BADGE_TEXT);
});
