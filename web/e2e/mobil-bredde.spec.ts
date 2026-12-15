import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

// Story 6.1 (NFR7, NFR13, #91): the phone-width part of the walkthrough.
// Every screen is opened at 360 px and 320 px wide, with text at 100 % and at
// 200 %. On each one: no sideways scrolling, no visible element past the left
// or right edge (header and footer included), and no content cut off by a box
// that hides its overflow. walkthrough.spec.ts covers 360 px for one step of
// each kind; this spec adds 320 px, every Course Step, every question of an
// attempt and all 15 demo scenarios. api runs in Demo Mode. Nothing is mocked.

const KEY = "felleklar:v1";
const contentDir = fileURLToPath(new URL("../../content/", import.meta.url));

type Option = { id: string; text: string };
type BankQuestion = {
  id: string;
  type: "multiple-choice" | "order";
  stem: string;
  options: Option[];
  correct: string | string[];
};

const bank = (
  JSON.parse(readFileSync(`${contentDir}quiz/question-bank.json`, "utf-8")) as {
    questions: BankQuestion[];
  }
).questions;

const scenarios = readdirSync(`${contentDir}test-scenarios/`)
  .map((name) => /^ts-(\d+)-/.exec(name)?.[1])
  .filter((n): n is string => Boolean(n))
  .map(Number)
  .sort((a, b) => a - b);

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
  await page.goto("/kurs");
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: courseStepIds().slice(0, done),
        quizPassedAt: passed ? "2026-12-15T10:00:00.000Z" : null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
}

/** What overflows on the page as it is now. Empty means it fits. */
async function overflow(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const width = doc.clientWidth;
    const problems: string[] = [];
    if (doc.scrollWidth > width) {
      problems.push(`page scrolls sideways: ${doc.scrollWidth} > ${width}`);
    }
    const name = (el: Element) =>
      `<${el.tagName.toLowerCase()} class="${String(el.getAttribute("class") ?? "").slice(0, 70)}"> «${(el.textContent ?? "").trim().slice(0, 40)}»`;
    // Screen-reader-only text is a 1 px box that clips on purpose.
    const srOnly = (el: Element) => {
      for (let at: Element | null = el; at; at = at.parentElement) {
        const s = getComputedStyle(at);
        const r = at.getBoundingClientRect();
        if (
          (s.clip !== "auto" || s.clipPath !== "none") &&
          r.width <= 1 &&
          r.height <= 1
        ) {
          return true;
        }
      }
      return false;
    };
    for (const el of document.querySelectorAll("body *")) {
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || s.display === "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (srOnly(el)) continue;
      if (r.right > width + 1 || r.left < -1) {
        problems.push(
          `past the edge (${Math.round(r.left)}..${Math.round(r.right)}): ${name(el)}`,
        );
      }
      const hidesX = s.overflowX !== "visible";
      const hidesY = s.overflowY !== "visible";
      if (hidesX && el.scrollWidth > el.clientWidth + 1) {
        problems.push(
          `cut off sideways (${el.scrollWidth} > ${el.clientWidth}): ${name(el)}`,
        );
      }
      // A box that scrolls up and down on purpose (overflow-y auto) is fine;
      // one that hides the rest is not.
      if (
        (s.overflowY === "hidden" || s.overflowY === "clip") &&
        el.scrollHeight > el.clientHeight + 1
      ) {
        problems.push(
          `cut off at the bottom (${el.scrollHeight} > ${el.clientHeight}): ${name(el)}`,
        );
      }
      if (!hidesY && s.textOverflow === "ellipsis") {
        problems.push(`text ends in an ellipsis: ${name(el)}`);
      }
    }
    return problems.slice(0, 8);
  });
}

/** Check the screen at 100 % text, then at 200 %. */
async function fits(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("main")).toBeVisible();
  // Images take a moment to get their size.
  await page.waitForFunction(() =>
    [...document.images].every((img) => img.complete),
  );
  expect(await overflow(page), `${label}, 100 % text`).toEqual([]);

  const before = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.body).fontSize),
  );
  // The type tokens are rem (globals.css), so a 200 % root doubles every size,
  // as the browser's text-size setting does.
  const style = await page.addStyleTag({ content: "html{font-size:200%}" });
  const after = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.body).fontSize),
  );
  expect(after, `${label}: body text doubled`).toBeGreaterThanOrEqual(
    before * 1.9,
  );
  expect(await overflow(page), `${label}, 200 % text`).toEqual([]);
  await style.evaluate((el) => (el as HTMLStyleElement).remove());
}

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
}

async function holdGate(page: Page) {
  const ring = page.getByTestId("hold-ring");
  await ring.focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(2400);
  await page.keyboard.up("Space");
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);
}

for (const width of [360, 320]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: width === 320 ? 640 : 740 } });

    test("landing, Innhold, every Course Step, Kilder and 404", async ({
      page,
    }) => {
      test.setTimeout(300_000);
      const ids = courseStepIds();

      await page.goto("/");
      await fits(page, "S0 landing, first visit");
      await seed(page, 5, false);
      await page.goto("/");
      await fits(page, "S0 landing, returning");
      await page.goto("/kurs");
      await fits(page, "S1 Innhold, 5 done");
      await page.goto(`/kurs/${ids[5]}`);
      await fits(page, "S2 current step");
      await page.goto(`/kurs/${ids[ids.length - 1]}`);
      await fits(page, "S2 locked step");

      // Every step, the long ones included, as a step already read.
      await seed(page, ids.length, false);
      await page.goto("/kurs");
      await fits(page, "S1 Innhold, all done");
      for (const id of ids) {
        await page.goto(`/kurs/${id}`);
        await fits(page, `S2 ${id}`);
      }

      await page.goto("/kilder");
      await fits(page, "S11 Kilder");
      await page.goto("/finnes-ikke");
      await fits(page, "404");
    });

    test("quiz: locked, unlocked, every question, a pass and a fail", async ({
      page,
    }) => {
      test.setTimeout(300_000);
      const total = 20; // the Quiz Attempt length (FR-5)
      await seed(page, 5, false);
      await page.goto("/quiz");
      await fits(page, "S4 quiz locked");

      await seed(page, courseStepIds().length, false);
      await page.goto("/quiz");
      await fits(page, "S3 quiz unlocked");
      await main(page).getByRole("button", { name: "Start quizen" }).click();
      for (let i = 1; i <= total; i++) {
        await expect(
          main(page).getByRole("button", { name: "Svar", exact: true }),
        ).toBeVisible();
        const q = await current(page);
        await fits(page, `S4 question ${i} (${q.id})`);
        await answerRight(page);
        await main(page)
          .getByRole("button", { name: "Svar", exact: true })
          .click();
        await fits(page, `S4 feedback ${i} (${q.id})`);
        await main(page)
          .getByRole("button", {
            name: i === total ? "Se resultatet" : "Neste spørsmål",
          })
          .click();
      }
      await expect(page.getByRole("heading", { level: 2 })).toHaveText(
        `${total} av ${total}`,
      );
      await fits(page, "S5 result, passed");

      // A second attempt that always picks the first option cannot pass.
      await seed(page, courseStepIds().length, false);
      await page.goto("/quiz");
      await main(page).getByRole("button", { name: "Start quizen" }).click();
      for (let i = 1; i <= total; i++) {
        const radio = main(page).locator('input[type="radio"]').first();
        if (await radio.count()) await radio.check();
        await main(page)
          .getByRole("button", { name: "Svar", exact: true })
          .click();
        await main(page)
          .getByRole("button", {
            name: i === total ? "Se resultatet" : "Neste spørsmål",
          })
          .click();
      }
      await expect(main(page)).toContainText("Ikke bestått");
      await fits(page, "S5 result, failed");
    });

    test("Field Helper: locked, gate, chooser and all demo scenarios", async ({
      page,
    }) => {
      test.setTimeout(420_000);
      expect(scenarios.length).toBeGreaterThanOrEqual(15);

      await seed(page, courseStepIds().length, false);
      await page.goto("/felthjelper");
      await fits(page, "S6 Field Helper locked");

      await seed(page, courseStepIds().length, true);
      await page.goto("/felthjelper");
      await page.waitForLoadState("networkidle");
      for (const [index, n] of scenarios.entries()) {
        await expect(page.getByTestId("safety-gate")).toBeVisible();
        if (index === 0) await fits(page, "S7 Safety Gate");
        await holdGate(page);
        await expect(page.getByTestId("scenario-chooser")).toBeVisible();
        if (index === 0) await fits(page, "S12 scenario chooser");
        await page.getByTestId(`scenario-${n}`).click();
        await expect(page.getByTestId("risk-check-form")).toBeVisible();
        await fits(page, `S8 form, scenario ${n}`);
        await page.getByRole("button", { name: "Send", exact: true }).click();
        const answer = page.getByTestId("answer-view");
        const stop = page.getByTestId("hard-stop-screen");
        await expect(answer.or(stop)).toBeVisible();
        const kind = (await stop.isVisible()) ? "S10 Hard Stop" : "S9 answer";
        await fits(page, `${kind}, scenario ${n}`);
        await page.getByRole("button", { name: "Avslutt økta" }).click();
      }
      await expect(page.getByTestId("safety-gate")).toBeVisible();
    });
  });
}
