import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

// Story 6.1 (NFR7, NFR13, UX-DR33, DR3): the parts of the full walkthrough an
// agent can check in a browser. Every surface S0 to S12 is opened at 360 px
// wide, then again with text at 200 %. On each one: no sideways scrolling, no
// sentence that says the user is ready, cleared or safe, a visible focus ring
// on everything Tab reaches, and a name for everything Tab reaches. The phone
// and VoiceOver parts stay with the owner (see docs/kvalitetssikring.md).
// api runs in Demo Mode (playwright.config.ts). Nothing is mocked.

const KEY = "felleklar:v1";
const contentDir = fileURLToPath(new URL("../../content/", import.meta.url));

const forbidden = JSON.parse(
  readFileSync(`${contentDir}safety/forbidden-phrases.json`, "utf-8"),
) as string[];

// A source's own name may contain «godkjent» (a publisher's approval). That is
// the publisher talking about itself, not the app talking about the user.
const publishers = (
  JSON.parse(readFileSync(`${contentDir}sources.json`, "utf-8")) as {
    publisher?: string;
  }[]
)
  .map((s) => s.publisher ?? "")
  .filter(Boolean);

function courseStepIds(): string[] {
  const dir = `${contentDir}course/`;
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const head = readFileSync(`${dir}${name}`, "utf-8").split(/^---\s*$/m)[1];
      return {
        id: /^id:\s*(.+)$/m
          .exec(head)![1]
          .trim()
          .replace(/^['"]|['"]$/g, ""),
        order: Number(/^order:\s*(\d+)/m.exec(head)![1]),
      };
    })
    .sort((a, b) => a.order - b.order)
    .map((s) => s.id);
}

async function seed(page: Page, done: number, passed: boolean) {
  const ids = courseStepIds();
  await page.goto("/kurs");
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: ids.slice(0, done),
        quizPassedAt: passed ? "2026-12-15T10:00:00.000Z" : null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
}

/** Sentences that claim readiness. «ikke» or «aldri» right before is fine. */
function claims(text: string): string[] {
  let rest = text;
  for (const name of publishers) rest = rest.split(name).join(" ");
  const lower = rest.toLowerCase();
  const hits: string[] = [];
  for (const phrase of forbidden) {
    let at = lower.indexOf(phrase);
    while (at !== -1) {
      // A «ikke» in an earlier sentence does not negate this one.
      const before = lower
        .slice(Math.max(0, at - 40), at)
        .split(/[.!?\n]/)
        .pop()!;
      if (!/(ikke|aldri|ingen)\s+(?:\S+\s+){0,3}$/.test(before)) {
        hits.push(phrase);
      }
      at = lower.indexOf(phrase, at + 1);
    }
  }
  return hits;
}

async function sideways(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

/** Tab through the page: every stop has a visible ring and a name. */
async function tabAudit(page: Page, label: string) {
  const problems: string[] = [];
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
  const seen = new Set<string>();
  let wrapped = false;
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      // The Next dev overlay is a dev tool, not the app.
      if (el.tagName.toLowerCase().startsWith("nextjs-")) return "dev";
      const s = getComputedStyle(el);
      // DESIGN.md: 2 px outline, 2 px offset. A decorative shadow is not one.
      const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
      const labelledBy = (el.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
        .join(" ")
        .trim();
      const labels =
        el instanceof HTMLInputElement ||
        el instanceof HTMLSelectElement ||
        el instanceof HTMLTextAreaElement
          ? [...(el.labels ?? [])].map((l) => l.textContent?.trim() ?? "")
          : [];
      const name =
        (el.getAttribute("aria-label") ?? "").trim() ||
        labelledBy ||
        labels.join(" ").trim() ||
        (el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement
          ? ""
          : (el.innerText ?? "").trim());
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        ring,
        name,
        inView: rect.width > 0 && rect.height > 0,
        id: el.id || el.getAttribute("data-testid") || "",
        key: `${el.tagName}|${el.id}|${el.getAttribute("data-testid")}|${(el.innerText ?? "").slice(0, 30)}|${Math.round(rect.top + window.scrollY)}|${Math.round(rect.left)}`,
      };
    });
    if (!stop) {
      wrapped = true;
      break;
    }
    if (stop === "dev") continue;
    if (seen.has(stop.key)) {
      wrapped = true;
      break;
    }
    seen.add(stop.key);
    const who = `${label}: <${stop.tag}> ${stop.name || stop.id}`;
    if (!stop.inView) {
      problems.push(`${who} takes focus but is not visible`);
      continue;
    }
    if (!stop.ring) problems.push(`${who} has no visible focus ring`);
    if (!stop.name) problems.push(`${who} has no name`);
  }
  expect(wrapped, `${label}: more than 80 Tab stops, audit cut short`).toBe(
    true,
  );
  expect(problems, label).toEqual([]);
}

/** The whole audit for one surface: 360 px, then text at 200 %. */
async function audit(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("main")).toBeVisible();
  expect(await sideways(page), `${label}: sideways scroll`).toBeLessThanOrEqual(
    0,
  );
  const text = await page.locator("body").innerText();
  expect(claims(text), `${label}: readiness claim`).toEqual([]);
  await tabAudit(page, label);

  const before = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.body).fontSize),
  );
  const style = await page.addStyleTag({ content: "html{font-size:200%}" });
  // The check means nothing if the text did not grow.
  const after = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.body).fontSize),
  );
  expect(after, `${label}: body text doubled`).toBeGreaterThanOrEqual(
    before * 1.9,
  );
  const wide = await sideways(page);
  if (wide > 0) {
    const who = await page.evaluate(() =>
      [...document.querySelectorAll("body, body *")]
        .filter(
          (el) =>
            el.getBoundingClientRect().right >
            document.documentElement.clientWidth + 1,
        )
        .slice(0, 5)
        .map(
          (el) =>
            `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} «${(el.textContent ?? "").slice(0, 40)}»`,
        ),
    );
    expect(
      wide,
      `${label}: sideways scroll at 200 %: ${who.join(" | ")}`,
    ).toBeLessThanOrEqual(0);
  }
  // Nothing may be cut off: every main child still fits the viewport width.
  const clipped = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    return [...document.querySelectorAll("main *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > limit || r.left < -1);
      })
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
  });
  expect(clipped, `${label}: content past the right edge at 200 %`).toEqual([]);
  await tabAudit(page, `${label} (200 %)`);
  await style.evaluate((el) => (el as HTMLStyleElement).remove());
}

test.use({ viewport: { width: 360, height: 740 } });

test("S0, S1, S2, S11 and the locked S4 and S6 at 360 px and 200 % text", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const ids = courseStepIds();

  await page.goto("/");
  await audit(page, "S0 landing, first visit");

  await seed(page, 5, false);
  await page.goto("/");
  await audit(page, "S0 landing, returning");

  await page.goto("/kurs");
  await audit(page, "S1 Innhold");

  await page.goto(`/kurs/${ids[0]}`);
  await audit(page, "S2 first step (reread)");
  expect(ids.length).toBeGreaterThan(6);
  await page.goto(`/kurs/${ids[5]}`);
  await audit(page, "S2 current step");
  await page.goto(`/kurs/${ids[ids.length - 1]}`);
  await audit(page, "S2 locked step");

  await page.goto("/quiz");
  await audit(page, "S4 quiz locked");
  await page.goto("/felthjelper");
  await audit(page, "S6 Field Helper locked");
  await page.goto("/kilder");
  await audit(page, "S11 Kilder / Om innholdet");
  await page.goto("/finnes-ikke");
  await audit(page, "404");
});

test("S3, S4 and S5 (a failed attempt) at 360 px and 200 % text", async ({
  page,
}) => {
  test.setTimeout(300_000);
  await seed(page, courseStepIds().length, false);

  await page.goto("/quiz");
  await audit(page, "S3 course complete, quiz unlocked");

  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Start quizen" }).click();
  await expect(main.getByRole("button", { name: "Svar" })).toBeVisible();
  await audit(page, "S4 question");

  const total = 20; // the Quiz Attempt length (FR-5)
  for (let i = 1; i <= total; i++) {
    const radio = main.locator('input[type="radio"]').first();
    if (await radio.count()) await radio.check();
    await main.getByRole("button", { name: "Svar", exact: true }).click();
    if (i === 1) await audit(page, "S4 feedback after Svar");
    await main
      .getByRole("button", {
        name: i === total ? "Se resultatet" : "Neste spørsmål",
      })
      .click();
  }
  await expect(page.getByRole("heading", { level: 2 })).toContainText(
    `av ${total}`,
  );
  // Always picking the first option cannot pass: the result is a fail (S5).
  await expect(main).toContainText("Ikke bestått");
  await audit(page, "S5 quiz result");
});

test("S7, S12, S8, S9 and S10 at 360 px and 200 % text", async ({ page }) => {
  test.setTimeout(240_000);
  await seed(page, courseStepIds().length, true);

  await page.goto("/felthjelper");
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await audit(page, "S7 Safety Gate");

  // Keyboard equivalent of the hold: Space held for 2 s.
  const ring = page.getByTestId("hold-ring");
  await ring.focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(2400);
  await page.keyboard.up("Space");
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);

  await expect(page.getByTestId("scenario-chooser")).toBeVisible();
  await audit(page, "S12 scenario chooser");

  await page.getByTestId("scenario-5").click();
  await expect(page.getByTestId("risk-check-form")).toBeVisible();
  await audit(page, "S8 risk check (scenario 5)");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByTestId("answer-view")).toBeVisible();
  await audit(page, "S9 the answer with a Warning");
  await page.getByRole("button", { name: "Avslutt økta" }).click();

  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await ring.focus();
  await page.keyboard.down("Enter");
  await page.waitForTimeout(2400);
  await page.keyboard.up("Enter");
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);
  await page.getByTestId("scenario-4").click();
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByTestId("hard-stop-screen")).toBeVisible();
  await audit(page, "S10 Hard Stop");
});
