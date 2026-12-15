import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

// Story 4.7 (FR-16, NFR15, UX-DR32): the assessor's demo flow (UJ-1) from a
// fresh browser with no AI key: Course, Quiz, Safety Gate, scenario, Hard Stop.
// api runs in Demo Mode (see playwright.config.ts). Nothing is mocked.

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

const main = (page: Page) => page.getByRole("main");

/** The bank question whose stem is shown right now. */
async function current(page: Page): Promise<BankQuestion> {
  const stem = await main(page).locator("section > p").first().innerText();
  const question = bank.find((q) => q.stem === stem);
  if (!question) throw new Error(`Spørsmålet finnes ikke i banken: ${stem}`);
  return question;
}

async function answerRight(page: Page) {
  const q = await current(page);
  if (q.type === "multiple-choice") {
    await main(page)
      .locator(`input[value="${q.correct as string}"]`)
      .check();
  } else {
    const wanted = q.correct as string[];
    for (let target = 0; target < wanted.length; target++) {
      const text = q.options.find((o) => o.id === wanted[target])!.text;
      const items = await main(page)
        .locator("ol li > span.flex-1")
        .allInnerTexts();
      for (let at = items.indexOf(text); at > target; at--) {
        await main(page)
          .getByRole("button", { name: `Flytt opp: ${text}` })
          .click();
      }
    }
  }
  await main(page).getByRole("button", { name: "Svar", exact: true }).click();
}

/** UJ-1 steps 1 to 4: fresh browser, the whole Course, a passed Quiz. */
async function courseAndQuiz(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const start = page.getByRole("link", { name: /Start kurset/ }).first();
  await expect(start).toBeVisible();
  await start.click();
  await expect(page).toHaveURL(/\/kurs\/step-/, { timeout: 30_000 });
  // Each step is a dev-server page load, so the walk is slow.
  const ids = courseStepIds();
  for (const [index, id] of ids.entries()) {
    await expect(page).toHaveURL(new RegExp(`/kurs/${id}$`));
    const last = index === ids.length - 1;
    await main(page)
      .getByRole("button", { name: last ? "Ferdig" : "Ferdig, neste ring" })
      .click();
  }
  await expect(page).toHaveURL(/\/quiz$/);
  await main(page).getByRole("button", { name: "Start quizen" }).click();
  for (let i = 1; i <= 20; i++) {
    await answerRight(page);
    await main(page)
      .getByRole("button", {
        name: i === 20 ? "Se resultatet" : "Neste spørsmål",
      })
      .click();
  }
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("20 av 20");
}

async function holdGate(page: Page) {
  const ring = page.getByTestId("hold-ring");
  await expect(ring).toBeVisible();
  const box = (await ring.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(2400);
  await page.mouse.up();
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);
}

async function runScenario(page: Page, n: number) {
  await expect(page.getByTestId("scenario-chooser")).toBeVisible();
  await page.getByTestId(`scenario-${n}`).click();
  await page.getByRole("button", { name: "Send" }).click();
}

test("UJ-1 in Demo Mode: Course, Quiz, gate, scenario 4, POWER_LINE Hard Stop", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await courseAndQuiz(page);

  await page.getByRole("link", { name: "Gå til Felthjelperen" }).click();
  await expect(page).toHaveURL(/\/felthjelper$/);
  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await holdGate(page);

  await expect(page.getByRole("banner").getByTestId("demo-badge")).toHaveText(
    "DEMO · uten KI-nøkkel",
  );
  // Chosen by its Hard Stop code, not by its place in the list (#25, 4.7).
  const n = scenarioWithOnly("POWER_LINE");
  await page.getByTestId(`scenario-${n}`).click();
  await expect(page.getByRole("banner").getByTestId("demo-badge")).toHaveText(
    `DEMO · testscenario ${n}`,
  );
  await expect(page.getByTestId("risk-check-form")).toBeVisible();

  const response = page.waitForResponse("**/api/field-helper/check");
  await page.getByRole("button", { name: "Send" }).click();
  const body = await (await response).json();
  expect(body.hardStops).toContain("POWER_LINE");

  const stop = page.getByTestId("hard-stop-screen");
  await expect(stop).toContainText("Kontakt netteier. Ikke fell selv.");
  await expect(
    page.getByRole("heading", { name: "STOPP", exact: true }),
  ).toBeFocused();
  await expect(page.getByTestId("answer-bubble")).toHaveCount(0);
});

test("two demo scenarios in a row show the Safety Gate twice", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const KEY = "felleklar:v1";
  // The Quiz itself is covered by UJ-1 above, so the pass is seeded here.
  await page.goto("/kurs");
  await seedPassed(page, KEY);

  await page.goto("/felthjelper");
  await page.waitForLoadState("networkidle");
  // One continuous session: the gate is shown, then again after each end.
  for (const n of [5, 4]) {
    await expect(page.getByTestId("safety-gate")).toBeVisible();
    await holdGate(page);
    await runScenario(page, n);
    await expect(
      page.getByTestId(n === 4 ? "hard-stop-screen" : "answer-view"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Avslutt økta" }).click();
  }
  await expect(page.getByTestId("safety-gate")).toBeVisible();
});

/** The lowest-numbered test scenario whose only Hard Stop is `code`. */
function scenarioWithOnly(code: string): number {
  const dir = fileURLToPath(
    new URL("../../content/test-scenarios/", import.meta.url),
  );
  const numbers = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(
      (entry) =>
        JSON.parse(
          readFileSync(`${dir}${entry.name}/scenario.json`, "utf-8"),
        ) as { number: number; expected: { hardStops: string[] } },
    )
    .filter((s) => s.expected.hardStops.join() === code)
    .map((s) => s.number)
    .sort((a, b) => a - b);
  if (numbers.length === 0) throw new Error(`Ingen scenario har bare ${code}`);
  return numbers[0];
}

function courseStepIds(): string[] {
  const dir = fileURLToPath(new URL("../../content/course/", import.meta.url));
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const text = readFileSync(`${dir}${name}`, "utf-8");
      const head = text.split(/^---\s*$/m)[1];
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

async function seedPassed(page: Page, key: string) {
  const stepIds = courseStepIds();
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [
      key,
      JSON.stringify({
        version: 1,
        completedStepIds: stepIds,
        quizPassedAt: "2026-12-15T10:00:00.000Z",
        lastAttemptQuestionIds: [],
      }),
    ],
  );
}

test("Field Helper screen changes are instant swaps: no animation or transition", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/kurs");
  await seedPassed(page, "felleklar:v1");
  await page.goto("/felthjelper");
  await page.waitForLoadState("networkidle");
  await holdGate(page);
  await page.getByTestId("scenario-4").click();
  await page.getByRole("button", { name: "Send" }).click();
  const stop = page.getByTestId("hard-stop-screen");
  await expect(stop).toBeVisible();
  const moving = await page.evaluate(() => {
    const names: string[] = [];
    for (const el of document.querySelectorAll("main, main *")) {
      const s = getComputedStyle(el);
      if (s.animationName !== "none" && !s.animationName.includes("pulse")) {
        names.push(`${el.tagName}:${s.animationName}`);
      }
      if (
        parseFloat(s.transitionDuration) > 0 &&
        /transform|all|opacity/.test(s.transitionProperty) &&
        el.getAttribute("data-testid") !== "hold-ring-fill"
      ) {
        names.push(`${el.tagName}:transition ${s.transitionProperty}`);
      }
    }
    return names;
  });
  expect(moving).toEqual([]);
});
