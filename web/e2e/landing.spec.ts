import { expect, test, type Page } from "@playwright/test";

// Story 1.5 (UX-DR28, UX-DR34, FR-3, FR-16, DR3, AD-12): the first-visit
// landing page. /api/status is mocked so the badge does not depend on the
// real api mode. The Stump and the returning states: stump.spec.ts.

const DESKTOP = { width: 1280, height: 800 };
const WIDE = { width: 1440, height: 900 };
const TABLET = { width: 900, height: 800 };
const PHONE = { width: 390, height: 844 };
const BADGE_TEXT = "DEMO · uten KI-nøkkel";

const HEADLINE = "Lær å felle et tre, ring for ring.";
const PARTS = ["Kurs", "Quiz", "Felthjelper"];
const STORAGE_FIRST = "Fremgangen lagres bare i denne nettleseren.";
const LIMIT_LEADS = [
  "Ikke et kursbevis.",
  "Aldri grønt lys.",
  "Aldri mens du sager.",
  "Ikke i stedet for et kurs.",
];

// Mirrors FORBIDDEN in api/tests/test_content.py, plus the voice rules in
// EXPERIENCE.md. Whole words with inflections; "Felleklar" is fine.
const FORBIDDEN = [
  /\bsertifikat\w*/,
  /\bgodkjen\w*/,
  /\bklar(?:e|t)?\b/,
  /\bklarert\b/,
  /\b(?:trygg|trygge|trygt)\b/,
  /\bok å felle\b/,
  /\bgreit å felle\b/,
  /\bdessverre\b/,
  /\boops\b/,
];

type Mode = "demo" | "live" | "down";

async function mockStatus(page: Page, mode: Mode) {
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
}

/** Load / and wait until the status call has been answered. */
async function openLanding(page: Page, mode: Mode = "demo") {
  await mockStatus(page, mode);
  const statusCall = page.waitForRequest("**/api/status");
  await page.goto("/");
  await statusCall;
  await page.waitForLoadState("networkidle");
}

const howItWorks = (page: Page) =>
  page
    .getByRole("main")
    .getByRole("list")
    .filter({
      has: page.getByRole("heading", { level: 3 }),
    });
const limitsSection = (page: Page) =>
  page.getByRole("main").getByRole("region", { name: "Ærlig om grensene" });

async function expectLandingText(page: Page) {
  const main = page.getByRole("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADLINE);
  await expect(main).toContainText("tenk smart");
  await expect(main).toContainText("ikke jobb alene");
  await expect(main).toContainText("hode før muskler");

  const items = howItWorks(page).getByRole("listitem");
  await expect(items).toHaveCount(3);
  for (const [index, title] of PARTS.entries()) {
    const item = items.nth(index);
    await expect(item).toBeVisible();
    await expect(
      item.getByRole("heading", { level: 3, name: title, exact: true }),
    ).toBeVisible();
    await expect(item.locator('[aria-hidden="true"]')).toHaveText(
      String(index + 1),
    );
    await expect(item.locator("p")).toHaveCount(1);
  }

  const limits = limitsSection(page).getByRole("listitem");
  await expect(limits).toHaveCount(LIMIT_LEADS.length);
  for (const [index, lead] of LIMIT_LEADS.entries()) {
    await expect(limits.nth(index)).toBeVisible();
    await expect(limits.nth(index)).toContainText(lead);
  }

  // Story 2.4: the notice names every reason progress can be gone.
  const notice = main.getByText(STORAGE_FIRST);
  await expect(notice).toBeVisible();
  await expect(notice).toHaveText(
    /^Fremgangen lagres bare i denne nettleseren\. [^.]*annen nettleser[^.]*annen enhet[^.]*på nytt\. [^.]*sletter nettleserdata[^.]*nullstille fremgangen\.$/,
  );

  const footerLink = page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Kilder og om innholdet" });
  await expect(footerLink).toBeVisible();
  await expect(footerLink).toHaveAttribute("href", "/kilder");
}

test.describe("content", () => {
  test("demo: headline, three parts, four limits, notice, footer link and the DEMO badge", async ({
    page,
  }) => {
    await openLanding(page, "demo");
    await expect(page).toHaveTitle("Felleklar");
    await expectLandingText(page);
    const badge = page.getByRole("banner").getByTestId("demo-badge");
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText(BADGE_TEXT);
  });

  test("live: the same page with no badge", async ({ page }) => {
    await openLanding(page, "live");
    await expectLandingText(page);
    await expect(page.getByText(BADGE_TEXT)).toHaveCount(0);
  });

  test("the limits say what Felleklar does not do", async ({ page }) => {
    await openLanding(page);
    const limits = limitsSection(page).getByRole("listitem");
    await expect(limits.nth(0)).toContainText("ingen papirer");
    await expect(limits.nth(1)).toContainText(
      "aldri at det er uten fare å felle et tre",
    );
    await expect(limits.nth(1)).toContainText("Felthjelperen");
    await expect(limits.nth(2)).toContainText("ikke mens du sager");
    await expect(limits.nth(2)).toContainText("Motorsagen skal være av");
    await expect(limits.nth(3)).toContainText("erstatter ikke et formelt");
    await expect(limits.nth(3)).toContainText(
      "Ta et motorsagkurs, også om du har erfaring",
    );
  });

  test("the page itself calls no api; only the badge asks for the status", async ({
    page,
  }) => {
    const apiCalls: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith("/api/")) apiCalls.push(pathname);
    });
    await openLanding(page);
    expect(apiCalls).toEqual(["/api/status"]);
  });
});

test("api down: the page renders completely, no badge, no page error", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.route("**/api/**", (route) => route.abort());
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await page.waitForLoadState("networkidle");
  await expectLandingText(page);
  await expect(page.getByText(BADGE_TEXT)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test.describe("layout", () => {
  async function itemBoxes(page: Page) {
    const items = howItWorks(page).getByRole("listitem");
    await expect(items).toHaveCount(3);
    return Promise.all(
      [0, 1, 2].map(async (i) => (await items.nth(i).boundingBox())!),
    );
  }

  for (const [name, viewport] of [
    ["phone", PHONE],
    ["tablet", TABLET],
  ] as const) {
    test(`${name} (${viewport.width} px): the three parts are stacked`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openLanding(page);
      const [a, b, c] = await itemBoxes(page);
      expect(b.x).toBeCloseTo(a.x, 0);
      expect(c.x).toBeCloseTo(a.x, 0);
      expect(b.y).toBeGreaterThan(a.y + a.height - 1);
      expect(c.y).toBeGreaterThan(b.y + b.height - 1);
    });
  }

  test("desktop: the three parts are one row of numbered columns", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await openLanding(page);
    const [a, b, c] = await itemBoxes(page);
    expect(b.y).toBeCloseTo(a.y, 0);
    expect(c.y).toBeCloseTo(a.y, 0);
    expect(b.x).toBeGreaterThan(a.x + a.width - 1);
    expect(c.x).toBeGreaterThan(b.x + b.width - 1);
  });

  test("desktop: the text is left-aligned with the header wordmark", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await openLanding(page);
    const wordmark = await page
      .getByRole("banner")
      .getByRole("link", { name: "Felleklar" })
      .boundingBox();
    const headline = await page
      .getByRole("heading", { level: 1 })
      .boundingBox();
    expect(headline!.x).toBeCloseTo(wordmark!.x, 0);
    expect(headline!.x + headline!.width).toBeLessThanOrEqual(
      wordmark!.x + 640,
    );
    // The Stump sits to the right of the text (Story 2.4).
    const stump = await page
      .getByRole("main")
      .getByTestId("stump")
      .boundingBox();
    expect(stump!.x).toBeGreaterThanOrEqual(headline!.x + headline!.width);
  });

  for (const [name, viewport] of [
    ["phone", PHONE],
    ["tablet", TABLET],
    ["desktop", DESKTOP],
    ["wide desktop", WIDE],
  ] as const) {
    test(`no text box in main is wider than 640 px at ${name} (${viewport.width} px)`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openLanding(page);
      const widths = await page.locator("main p, main li").evaluateAll((els) =>
        els.map((el) => ({
          text: (el.textContent ?? "").slice(0, 40),
          width: el.getBoundingClientRect().width,
        })),
      );
      expect(widths.length).toBeGreaterThan(8);
      for (const { text, width } of widths) {
        expect(width, text).toBeLessThanOrEqual(640);
      }
    });
  }
});

test.describe("voice", () => {
  test("the page text has no exclamation mark and no forbidden word", async ({
    page,
  }) => {
    await openLanding(page);
    const text = await page.evaluate(() => document.body.innerText);
    const normal = text.replace(/\s+/g, " ").toLowerCase();
    expect(normal).toContain("lær å felle et tre");
    expect(text).not.toContain("!");
    for (const pattern of FORBIDDEN) {
      expect(normal, String(pattern)).not.toMatch(pattern);
    }
  });

  test('"kursbevis" only says what Felleklar or a pass is not', async ({
    page,
  }) => {
    await openLanding(page);
    const text = await page.evaluate(() => document.body.innerText);
    const sentences = text
      .replace(/\s+/g, " ")
      .split(/(?<=\.)\s/)
      .filter((sentence) => /kursbevis/i.test(sentence));
    expect(sentences.length).toBeGreaterThan(0);
    for (const sentence of sentences) {
      expect(sentence).toMatch(/\b(?:ikke|ingen)\b/i);
    }
  });
});

test.describe("structure and keyboard", () => {
  test.use({ viewport: DESKTOP });

  test("one h1, then h2 and h3 in order, and the three landmarks", async ({
    page,
  }) => {
    await openLanding(page);
    const headings = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((els) =>
        els.map((el) => ({
          level: Number(el.tagName[1]),
          text: el.textContent?.trim(),
        })),
      );
    expect(headings).toEqual([
      { level: 1, text: HEADLINE },
      { level: 2, text: "Slik virker det" },
      { level: 3, text: "Kurs" },
      { level: 3, text: "Quiz" },
      { level: 3, text: "Felthjelper" },
      { level: 2, text: "Ærlig om grensene" },
    ]);
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
  });

  test("Tab goes skip link, wordmark, nav, Start kurset, footer, with an ink outline and 48 px", async ({
    page,
  }) => {
    await openLanding(page);
    // A fresh context: the one action in main is "Start kurset" (Story 2.4).
    await expect(
      page.getByRole("main").getByRole("link", { name: "Start kurset" }),
    ).toBeVisible();
    const expected = [
      { text: "Hopp til innholdet", landmark: undefined },
      { text: "Felleklar", landmark: "header" },
      { text: "Kurs", landmark: "header" },
      { text: "Quiz", landmark: "header" },
      { text: "Felthjelper", landmark: "header" },
      { text: "Kilder", landmark: "header" },
      { text: "Om innholdet", landmark: "header" },
      { text: "Start kurset", landmark: "main" },
      { text: "Kilder og om innholdet", landmark: "footer" },
    ];
    for (const step of expected) {
      await page.keyboard.press("Tab");
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        // Buttons fade their colours (transition-colors), the focus outline
        // too: read the end state, not a frame in between.
        el.getAnimations().forEach((animation) => animation.finish());
        const style = getComputedStyle(el);
        return {
          text: el.textContent?.trim(),
          landmark: el.closest("header, main, footer")?.tagName.toLowerCase(),
          outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
          offset: style.outlineOffset,
          height: el.getBoundingClientRect().height,
        };
      });
      expect(state.text).toBe(step.text);
      expect(state.landmark).toBe(step.landmark);
      expect(state.outline).toBe("2px solid rgb(43, 33, 24)");
      expect(state.offset).toBe("2px");
      expect(state.height).toBeGreaterThanOrEqual(48);
    }
  });
});

for (const [name, viewport] of [
  ["desktop", DESKTOP],
  ["phone", PHONE],
] as const) {
  test(`every visible link on / is at least 48 × 48 px at ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openLanding(page);
    const targets = page.locator("header a, main a, footer a, main button");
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

/**
 * At 200 % text, once storage is read and the action row is there, nothing
 * scrolls sideways and `action` is within the viewport (it wraps).
 */
async function expectReflow(page: Page, action: string) {
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const main = page.getByRole("main");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(main.getByTestId("stump")).not.toHaveAttribute(
    "data-pending",
    "true",
  );
  const link = main.getByRole("link", { name: action });
  await expect(link).toBeVisible();
  const { scrollWidth, clientWidth, rootFontSize } = await page.evaluate(
    () => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
    }),
  );
  expect(rootFontSize).toBe("32px");
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  const box = (await link.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(clientWidth);
}

test("reflows at 360 px with 200 % text", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openLanding(page);
  await expectReflow(page, "Start kurset");
});

test("returning: reflows at 360 px with 200 % text, Fortsett wraps", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openLanding(page);
  // Step 1's id and N from the first-visit page itself.
  const main = page.getByRole("main");
  const start = main.getByRole("link", { name: "Start kurset" });
  const href = (await start.getAttribute("href"))!;
  const caption = await main.getByText(/^0 av \d+ ringer er fylt$/).innerText();
  const N = Number(/av (\d+)/.exec(caption)![1]);
  test.skip(N < 2, "needs ring 2 (Story 2.5)");

  await page.evaluate(
    (id) => {
      localStorage.setItem(
        "felleklar:v1",
        JSON.stringify({
          version: 1,
          completedStepIds: [id],
          quizPassedAt: null,
          lastAttemptQuestionIds: [],
        }),
      );
    },
    href.replace(/^\/kurs\//, ""),
  );
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hei igjen. Ring 2 venter.",
  );
  await expectReflow(page, "Fortsett der du slapp: ring 2");
});
