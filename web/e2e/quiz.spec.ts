import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 3.2 (FR-3, UX-DR15, UX-DR30, DR3): /quiz is S3 when every step is done
// and the lock state otherwise. The attempt itself is Story 3.3.

type Step = { id: string; order: number };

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

async function open(page: Page, url: string, done: string[] = []) {
  await page.route("**/api/status", (route) => route.abort());
  await page.goto("/kurs");
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: done,
        quizPassedAt: null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test("a fresh context sees the lock state on /quiz, with no way to start", async ({
  page,
}) => {
  await open(page, "/quiz");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz");
  const main = page.getByRole("main");
  await expect(main.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();
  await expect(main.getByRole("img", { name: "Låst" })).toBeVisible();
  const link = main.getByRole("link", { name: "Fortsett: ring 1" });
  await expect(link).toHaveAttribute("href", `/kurs/${steps[0].id}`);
  await expect(main.getByRole("button", { name: "Start quizen" })).toHaveCount(
    0,
  );
});

test("with every step done, /quiz is S3 and survives a reload", async ({
  page,
}) => {
  await open(
    page,
    "/quiz",
    steps.map((step) => step.id),
  );
  const start = page.getByRole("main").getByRole("button", {
    name: "Start quizen",
  });
  await expect(start).toBeVisible();
  await expect(page.getByText("Quizen er åpen.")).toBeVisible();
  await expect(page.locator('[data-part="bark"] [data-segment]')).toHaveCount(
    20,
  );
  await expect(page.getByText(`${N} av ${N} ringer er fylt`)).toBeAttached();
  await page.reload();
  await expect(start).toBeVisible();
  await start.focus();
  await expect(start).toBeFocused();
});

test("the bark row and the top nav lead to the lock state", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await open(page, "/kurs", [steps[0].id]);
  const nav = page.getByRole("navigation", { name: "Hovedmeny" });
  const quizLink = nav.getByRole("link", { name: /Quiz/ });
  await expect(quizLink.getByRole("img", { name: "låst" })).toBeVisible();

  const row = page.getByRole("main").getByRole("link", { name: /Barken/ });
  await expect(row).toContainText("Låst");
  await row.click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();

  await page.goto("/kurs");
  await nav.getByRole("link", { name: /Quiz/ }).click();
  await expect(page).toHaveURL(/\/quiz$/);
});

test("a step added after completion locks the Quiz again", async ({ page }) => {
  // One id missing from the stored list stands for a step added later.
  await open(
    page,
    "/quiz",
    steps.slice(0, -1).map((step) => step.id),
  );
  await expect(page.getByText(`Låst til ring ${N} er fylt.`)).toBeVisible();
  await expect(
    page.getByRole("link", { name: `Fortsett: ring ${N}` }),
  ).toHaveAttribute("href", `/kurs/${steps[N - 1].id}`);
});

// Story 3.3 (FR-5, FR-6, FR-7, UX-DR10/12/13): taking an attempt.

type Option = { id: string; text: string };
type BankQuestion = {
  id: string;
  type: "multiple-choice" | "order";
  stem: string;
  options: Option[];
  correct: string | string[];
};

const bank = (
  JSON.parse(
    readFileSync(
      fileURLToPath(
        new URL("../../content/quiz/question-bank.json", import.meta.url),
      ),
      "utf-8",
    ),
  ) as { questions: BankQuestion[] }
).questions;

const allDone = steps.map((step) => step.id);
const mainOf = (page: Page) => page.getByRole("main");

async function storedProgress(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) as string),
    KEY,
  );
}

/** The bank question whose stem is shown right now. */
async function current(page: Page): Promise<BankQuestion> {
  const stem = await mainOf(page).locator("section > p").first().innerText();
  const question = bank.find((q) => q.stem === stem);
  if (!question) throw new Error(`Spørsmålet finnes ikke i banken: ${stem}`);
  return question;
}

/** Answers the shown question rightly (or wrongly) and commits it. */
async function answer(page: Page, right: boolean) {
  const q = await current(page);
  const main = mainOf(page);
  if (q.type === "multiple-choice") {
    const id = right
      ? (q.correct as string)
      : (q.options.find((o) => o.id !== q.correct) as Option).id;
    await main.locator(`input[value="${id}"]`).check();
  } else if (right) {
    const wanted = q.correct as string[];
    for (let target = 0; target < wanted.length; target++) {
      const text = (q.options.find((o) => o.id === wanted[target]) as Option)
        .text;
      const items = await main.locator("ol li > span.flex-1").allInnerTexts();
      for (let at = items.indexOf(text); at > target; at--) {
        await main.getByRole("button", { name: `Flytt opp: ${text}` }).click();
      }
    }
  }
  await main.getByRole("button", { name: "Svar", exact: true }).click();
}

async function startAttempt(page: Page) {
  await open(page, "/quiz", allDone);
  await mainOf(page).getByRole("button", { name: "Start quizen" }).click();
}

/** Skips ahead (answering rightly) until a question of `type` is shown. */
async function skipTo(page: Page, type: BankQuestion["type"]) {
  for (let i = 0; i < 19; i++) {
    if ((await current(page)).type === type) return;
    await answer(page, true);
    await mainOf(page).getByRole("button", { name: "Neste spørsmål" }).click();
  }
}

test("an attempt asks one question at a time, with feedback and a source", async ({
  page,
}) => {
  await startAttempt(page);
  const heading = page.getByRole("heading", { level: 2 });
  await expect(heading).toHaveText("Spørsmål 1 av 20");
  await expect(heading).toBeFocused();

  const first = await current(page);
  await answer(page, false);
  const main = mainOf(page);
  await expect(main.getByText("Feil svar.", { exact: true })).toBeVisible();
  if (first.type === "multiple-choice") {
    await expect(main.getByText("Ditt svar", { exact: true })).toBeVisible();
    await expect(main.getByText("Riktig svar", { exact: true })).toBeVisible();
    await expect(main.locator('input[type="radio"]').first()).toBeDisabled();
  } else {
    await expect(main.getByText("Riktig rekkefølge:")).toBeVisible();
  }
  await expect(
    main.getByRole("link", { name: /^Kilde:/ }).first(),
  ).toBeVisible();
  const next = main.getByRole("button", { name: "Neste spørsmål" });
  await expect(next).toBeFocused();

  // It never advances by itself.
  await page.waitForTimeout(500);
  await expect(heading).toHaveText("Spørsmål 1 av 20");
  await next.click();
  await expect(heading).toHaveText("Spørsmål 2 av 20");
  await expect(heading).toBeFocused();
});

test("an answer can change until Svar, and Svar needs one", async ({
  page,
}) => {
  await startAttempt(page);
  await skipTo(page, "multiple-choice");
  const main = mainOf(page);
  await expect(
    main.getByRole("button", { name: "Svar", exact: true }),
  ).toBeDisabled();
  const radios = main.getByRole("radio");
  await radios.nth(0).check();
  await radios.nth(1).check();
  await expect(radios.nth(0)).not.toBeChecked();
  await expect(radios.nth(1)).toBeChecked();
});

test("an order question moves with the buttons and shows the right order", async ({
  page,
}) => {
  await startAttempt(page);
  await skipTo(page, "order");
  const main = mainOf(page);
  const items = () => main.locator("ol li > span.flex-1").allInnerTexts();
  const before = await items();
  await main
    .getByRole("button", { name: /^Flytt ned:/ })
    .first()
    .click();
  const after = await items();
  expect(after[1]).toBe(before[0]);
  expect(after[0]).toBe(before[1]);
  await main.getByRole("button", { name: "Svar", exact: true }).click();
  await expect(main.getByText("Riktig rekkefølge:")).toBeVisible();
});

test("20 right answers grade the attempt and store a pass", async ({
  page,
}) => {
  await startAttempt(page);
  for (let i = 1; i <= 20; i++) {
    await answer(page, true);
    const label = i === 20 ? "Se resultatet" : "Neste spørsmål";
    await mainOf(page).getByRole("button", { name: label }).click();
  }
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("20 av 20");
  const stored = await storedProgress(page);
  expect(stored.lastAttemptQuestionIds).toHaveLength(20);
  expect(stored.quizPassedAt).not.toBeNull();
});

test("a failed attempt stores its questions but no pass", async ({ page }) => {
  await startAttempt(page);
  for (let i = 1; i <= 20; i++) {
    await answer(page, i > 2);
    const label = i === 20 ? "Se resultatet" : "Neste spørsmål";
    await mainOf(page).getByRole("button", { name: label }).click();
  }
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("18 av 20");
  const stored = await storedProgress(page);
  expect(stored.lastAttemptQuestionIds).toHaveLength(20);
  expect(stored.quizPassedAt).toBeNull();
});

test("Avslutt asks first, confirming drops the attempt and a new one starts", async ({
  page,
}) => {
  await startAttempt(page);
  await answer(page, true);
  await page.getByRole("button", { name: "‹ Avslutt" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Avslutte forsøket?" });
  await expect(dialog).toContainText("Svarene dine lagres ikke.");
  await expect(
    dialog.getByRole("button", { name: "Fortsett forsøket" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "Spørsmål 1 av 20",
  );

  await page.getByRole("button", { name: "‹ Avslutt" }).click();
  await dialog.getByRole("button", { name: "Avslutt", exact: true }).click();
  await expect(page).toHaveURL(/\/kurs$/);
  expect((await storedProgress(page)).lastAttemptQuestionIds).toEqual([]);

  await page.goto("/quiz");
  await expect(
    mainOf(page).getByRole("button", { name: "Start quizen" }),
  ).toBeVisible();
});

test("the attempt needs no api and shows no error", async ({ page }) => {
  await startAttempt(page);
  await answer(page, true);
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(
    0,
  );
});

// Story 3.4 (FR-7, FR-8, UX-DR5, UX-DR14): the result, knots and retry.

/** Finishes an attempt with the first `wrong` answers wrong. */
async function finishAttempt(page: Page, wrong: number) {
  await startAttempt(page);
  for (let i = 1; i <= 20; i++) {
    await answer(page, i > wrong);
    const label = i === 20 ? "Se resultatet" : "Neste spørsmål";
    await mainOf(page).getByRole("button", { name: label }).click();
  }
}

const KNOT_ROW = /^Ring \d+ · .+ · Spørsmål \d+/;

test("a fail shows the score, knots, rows and the way to try again", async ({
  page,
}) => {
  await finishAttempt(page, 3);
  const main = mainOf(page);
  const score = main.getByRole("heading", { level: 2 });
  await expect(score).toHaveText("17 av 20");
  await expect(score).toBeFocused();
  await expect(
    main.getByText("Ikke bestått. Kravet er 19 av 20."),
  ).toBeVisible();
  await expect(main.locator('[data-part="knot"]').first()).toBeAttached();
  expect(
    await main.getByRole("link", { name: KNOT_ROW }).count(),
  ).toBeGreaterThanOrEqual(3);
  await expect(main.getByRole("button", { name: "Prøv igjen" })).toBeVisible();
  await expect(
    main.getByText("Ca. halvparten av spørsmålene byttes ut."),
  ).toBeVisible();
  await expect(
    main.getByRole("link", { name: /^Les ring \d+ først$/ }),
  ).toBeVisible();
  expect(await main.innerText()).not.toMatch(/!|Dessverre|Du feilet|klar/i);
});

test("a Knot row opens a reread that returns to the same result", async ({
  page,
}) => {
  await finishAttempt(page, 3);
  await mainOf(page).getByRole("link", { name: KNOT_ROW }).first().click();
  await expect(page).toHaveURL(/\/kurs\/.+/);
  await page.getByRole("button", { name: "Tilbake til resultatet" }).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(mainOf(page).getByRole("heading", { level: 2 })).toHaveText(
    "17 av 20",
  );
  // Not stored: a reload brings back the entry screen.
  await page.reload();
  await expect(
    mainOf(page).getByRole("button", { name: "Start quizen" }),
  ).toBeVisible();
});

test("Prøv igjen starts a new attempt", async ({ page }) => {
  await finishAttempt(page, 3);
  await mainOf(page).getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "Spørsmål 1 av 20",
  );
});

test("a pass says so, and that it is no certificate", async ({ page }) => {
  await finishAttempt(page, 0);
  const main = mainOf(page);
  await expect(main.getByRole("heading", { level: 2 })).toHaveText("20 av 20");
  await expect(main.locator("#quiz-result-verdict")).toHaveText(
    "Quiz bestått.",
  );
  await expect(
    main.getByText("Bestått quiz er ikke et kursbevis og ingen godkjenning."),
  ).toBeVisible();
  await expect(
    main.locator('[data-part="core"][data-passed="true"]'),
  ).toBeAttached();
  await expect(main.locator('[data-part="tick"]')).toBeAttached();
  await expect(main.getByRole("link", { name: KNOT_ROW })).toHaveCount(0);
  await main.getByRole("button", { name: "Tilbake til Innhold" }).click();
  await expect(page).toHaveURL(/\/kurs$/);
});
