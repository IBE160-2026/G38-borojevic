import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Locator, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 6.1 (#92, NFR7, UX-DR33, DR3): the main journey with the keyboard
// only. Tab, Shift+Tab, Enter, Space, the arrow keys in a radio group and
// Escape in the confirm dialog. No click, fill or check drives the app; a
// seed in localStorage only skips ahead where a full pass would be slow.
// On each screen: the skip link «Hopp til innholdet» is the first Tab stop
// and moves focus into main, every Tab stop has a visible focus ring, and
// Tab and Shift+Tab both get all the way round (no keyboard trap).
// VoiceOver on a phone stays with the owner (docs/kvalitetssikring.md).
// api runs in Demo Mode (playwright.config.ts). Nothing is mocked.

const KEY = "felleklar:v1";
const contentDir = fileURLToPath(new URL("../../content/", import.meta.url));

const stepIds = readdirSync(`${contentDir}course/`)
  .filter((name) => name.endsWith(".md"))
  .map(
    (name) =>
      parse(
        readFileSync(`${contentDir}course/${name}`, "utf-8").split(
          /^---\s*$/m,
        )[1],
      ) as { id: string; order: number },
  )
  .sort((a, b) => a.order - b.order)
  .map((step) => step.id);

type Option = { id: string; text: string };
type BankQuestion = {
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

async function seed(page: Page, done: number, passed: boolean) {
  await page.goto("/kurs");
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: stepIds.slice(0, done),
        quizPassedAt: passed ? "2026-12-15T10:00:00.000Z" : null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
}

type Stop = {
  tag: string;
  name: string;
  ring: boolean;
  inView: boolean;
  inMain: boolean;
  inDialog: boolean;
  key: string;
};

/** The focused element, or "none" (body) or "dev" (the Next dev overlay). */
async function focused(page: Page): Promise<Stop | "none" | "dev"> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body || el === document.documentElement) {
      return "none";
    }
    if (el.tagName.toLowerCase().startsWith("nextjs-")) return "dev";
    const s = getComputedStyle(el);
    // DESIGN.md: 2 px ink outline, 2 px offset. A box-shadow ring also counts.
    const ring =
      el.matches(":focus-visible") &&
      ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2) ||
        s.boxShadow !== "none");
    const r = el.getBoundingClientRect();
    const name = (
      el.getAttribute("aria-label") ||
      el.innerText ||
      el.getAttribute("value") ||
      el.id
    )
      .trim()
      .slice(0, 60);
    return {
      tag: el.tagName.toLowerCase(),
      name,
      ring,
      inView: r.width > 0 && r.height > 0,
      inMain: !!document.getElementById("innhold")?.contains(el),
      inDialog: !!el.closest('[role="alertdialog"], [role="dialog"]'),
      key: `${el.tagName}|${el.id}|${el.getAttribute("data-testid")}|${el.getAttribute("value")}|${name}|${Math.round(r.top + window.scrollY)}|${Math.round(r.left)}`,
    };
  });
}

/**
 * Puts the focus navigation starting point at the top of the document, as on
 * a fresh page load, without focusing anything a user could see.
 */
async function toTop(page: Page) {
  await page.evaluate(() => {
    document.body.setAttribute("tabindex", "-1");
    document.body.focus();
    document.body.removeAttribute("tabindex");
  });
}

/** Tab (or Shift+Tab) once, skipping the dev overlay. Checks the ring. */
async function tab(page: Page, label: string, back = false) {
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press(back ? "Shift+Tab" : "Tab");
    const stop = await focused(page);
    if (stop === "dev") continue;
    if (stop !== "none") {
      expect(stop.inView, `${label}: <${stop.tag}> ${stop.name} hidden`).toBe(
        true,
      );
      expect(
        stop.ring,
        `${label}: <${stop.tag}> ${stop.name} has no visible focus ring`,
      ).toBe(true);
    }
    return stop;
  }
  throw new Error(`${label}: stuck in the dev overlay`);
}

/** Tabs forward until `target` has focus. Every stop on the way is checked. */
async function tabTo(page: Page, target: Locator, label: string, max = 120) {
  for (let i = 0; i < max; i++) {
    await tab(page, label);
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`${label}: Tab never reached ${target}`);
}

/**
 * The checks every screen gets: skip link first and working, then a full
 * round with Tab and one with Shift+Tab, each with a ring on every stop.
 */
async function auditScreen(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("main")).toBeVisible();

  // 1. «Hopp til innholdet» is the first Tab stop, and Enter moves focus to main.
  await toTop(page);
  const first = await tab(page, label);
  expect(first, `${label}: first Tab stop`).not.toBe("none");
  expect((first as Stop).name, `${label}: first Tab stop`).toBe(
    "Hopp til innholdet",
  );
  await page.keyboard.press("Enter");
  // Routes kept in a hidden Activity keep their own main#innhold: the one
  // focused must be the one on screen.
  await expect(page.getByRole("main"), `${label}: skip link`).toBeFocused();
  const next = await tab(page, label);
  if (next !== "none") {
    // The next stop is in main, or after it when main has nothing to focus.
    const header = await page.evaluate(
      () => !!document.activeElement?.closest("header"),
    );
    expect(
      header,
      `${label}: Tab after the skip link went back to the header`,
    ).toBe(false);
  }

  // 2. Forward: Tab passes every stop and gets back to the start, either out
  // of the page or straight round to the skip link (no trap).
  await toTop(page);
  const forward: string[] = [];
  let round = false;
  for (let i = 0; i < 150; i++) {
    const stop = await tab(page, label);
    if (stop === "none" || stop.key === forward[0]) {
      round = true;
      break;
    }
    // Back on a stop already seen, but not the first one: a trap.
    if (forward.includes(stop.key)) break;
    forward.push(stop.key);
  }
  expect(
    round,
    `${label}: Tab never got back round (trap or > 150 stops)`,
  ).toBe(true);
  expect(forward.length, `${label}: Tab stops`).toBeGreaterThan(1);

  // 3. Backward: Shift+Tab meets the same stops in reverse, ending on the
  // skip link.
  const backward: string[] = [];
  for (let i = 0; i < forward.length + 2; i++) {
    const stop = await tab(page, label, true);
    if (stop === "none") {
      expect(backward, `${label}: Shift+Tab left the page early`).toEqual([]);
      continue;
    }
    backward.push(stop.key);
    if (stop.key === forward[0]) break;
  }
  expect(backward.reverse(), `${label}: Shift+Tab order`).toEqual(forward);
}

/** Holds Space or Enter on the focused Hold-ring for `ms`. */
async function hold(page: Page, key: "Space" | "Enter", ms: number) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

const main = (page: Page) => page.getByRole("main");

/** The bank question on screen right now. */
async function shown(page: Page): Promise<BankQuestion> {
  const stem = await main(page).locator("section > p").first().innerText();
  const q = bank.find((b) => b.stem === stem);
  if (!q) throw new Error(`Spørsmålet finnes ikke i banken: ${stem}`);
  return q;
}

/** Answers the shown question rightly, with the keyboard only. */
async function answerByKeyboard(page: Page, label: string) {
  const q = await shown(page);
  const m = main(page);
  if (q.type === "multiple-choice") {
    // Tab enters the radio group on its first option; Space picks it, and
    // the arrow keys move the pick along the group.
    const radios = m.locator('input[type="radio"]');
    await tabTo(page, radios.first(), label);
    await page.keyboard.press("Space");
    const ids = await radios.evaluateAll((els) =>
      els.map((el) => (el as HTMLInputElement).value),
    );
    const at = ids.indexOf(q.correct as string);
    for (let i = 0; i < at; i++) await page.keyboard.press("ArrowDown");
    await expect(m.locator(`input[value="${q.correct}"]`)).toBeChecked();
    await expect(m.locator(`input[value="${q.correct}"]`)).toBeFocused();
  } else {
    const wanted = q.correct as string[];
    for (let target = 0; target < wanted.length; target++) {
      const text = q.options.find((o) => o.id === wanted[target])!.text;
      const items = await m.locator("ol li > span.flex-1").allInnerTexts();
      const at = items.indexOf(text);
      if (at <= target) continue;
      const up = m.getByRole("button", { name: `Flytt opp: ${text}` });
      await tabTo(page, up, label);
      for (let i = at; i > target; i--) {
        // Focus stays on the moved card's button, so Enter can repeat.
        await expect(up).toBeFocused();
        await page.keyboard.press("Enter");
      }
      await expect(m.locator("ol li > span.flex-1").nth(target)).toHaveText(
        text,
      );
    }
  }
  await tabTo(
    page,
    m.getByRole("button", { name: "Svar", exact: true }),
    label,
  );
  await page.keyboard.press("Enter");
  await expect(m).toContainText("Riktig");
}

test.use({ viewport: { width: 1280, height: 800 } });

test("landing → Start kurset → every ring with Ferdig, neste ring → quiz unlocked", async ({
  page,
}) => {
  test.setTimeout(300_000);
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // A fresh load: the very first Tab is the skip link, with no reset.
  const first = await tab(page, "S0 fresh load");
  expect((first as Stop).name).toBe("Hopp til innholdet");
  await auditScreen(page, "S0 landing");

  await tabTo(
    page,
    main(page).getByRole("link", { name: "Start kurset" }),
    "S0 landing",
  );
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`/kurs/${stepIds[0]}`);

  // Ring by ring: Tab from the step heading to the one primary action.
  for (let i = 0; i < stepIds.length; i++) {
    const label = `S2 ring ${i + 1}`;
    await expect(page).toHaveURL(`/kurs/${stepIds[i]}`);
    // After a step change, focus is on the new heading (EXPERIENCE.md).
    await expect(main(page).getByRole("heading", { level: 1 })).toBeFocused();
    if (i < 3) await auditScreen(page, label);
    const finish = main(page).getByRole("button", {
      name: i === stepIds.length - 1 ? "Ferdig" : "Ferdig, neste ring",
      exact: true,
    });
    await tabTo(page, finish, label);
    // Enter on even rings, Space on odd: both must work on a button.
    await page.keyboard.press(i % 2 === 0 ? "Enter" : "Space");
  }

  // S3: the Quiz is open.
  await expect(page).toHaveURL("/quiz");
  await expect(
    main(page).getByRole("button", { name: "Start quizen" }),
  ).toBeVisible();
  await auditScreen(page, "S3 quiz unlocked");
});

test("a quiz attempt with the keyboard: radios, ▲/▼, the leave dialog and the result", async ({
  page,
}) => {
  test.setTimeout(300_000);
  await seed(page, stepIds.length, false);
  await page.goto("/quiz");
  await auditScreen(page, "S3");

  const m = main(page);
  await tabTo(page, m.getByRole("button", { name: "Start quizen" }), "S3");
  await page.keyboard.press("Enter");
  await expect(
    m.getByRole("heading", { name: /Spørsmål 1 av 20/ }),
  ).toBeFocused();
  await auditScreen(page, "S4 question 1");

  // The leave dialog: focus starts on the safe choice, Tab and Shift+Tab stay
  // inside, Escape closes it and focus goes back to «‹ Avslutt».
  const leave = m.getByRole("button", { name: "‹ Avslutt" });
  await tabTo(page, leave, "S4");
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("alertdialog", { name: "Avslutte forsøket?" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Fortsett forsøket" }),
  ).toBeFocused();
  for (const back of [false, true]) {
    for (let i = 0; i < 6; i++) {
      const stop = await tab(page, "S4 dialog", back);
      expect(stop, "S4 dialog: focus left the page").not.toBe("none");
      expect((stop as Stop).inDialog, "S4 dialog: focus left the dialog").toBe(
        true,
      );
    }
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(leave).toBeFocused();
  // Enter on «Fortsett forsøket» closes it the same way.
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(leave).toBeFocused();
  await expect(
    m.getByRole("heading", { name: /Spørsmål 1 av 20/ }),
  ).toBeVisible();

  // All 20 questions, answered rightly with the keyboard: a pass.
  let sawOrder = false;
  for (let n = 1; n <= 20; n++) {
    const label = `S4 question ${n}`;
    if ((await shown(page)).type === "order" && !sawOrder) {
      sawOrder = true;
      await auditScreen(page, `${label} (order)`);
    }
    await answerByKeyboard(page, label);
    // Feedback puts focus on the next action.
    const next = m.getByRole("button", {
      name: n === 20 ? "Se resultatet" : "Neste spørsmål",
    });
    await expect(next).toBeFocused();
    if (n === 1) {
      await auditScreen(page, "S4 feedback");
      // The audit ends on the skip link: Tab back to the next action.
      await tabTo(page, next, "S4 feedback");
    }
    await page.keyboard.press(n % 2 === 0 ? "Space" : "Enter");
  }
  expect(sawOrder, "the attempt had an order question").toBe(true);

  await expect(m).toContainText("av 20");
  await expect(m).not.toContainText("Ikke bestått");
  await auditScreen(page, "S5 result (pass)");
});

test("Demo Mode with the keyboard: hold-ring, a Warning and a Hard Stop", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await seed(page, stepIds.length, true);
  await page.goto("/felthjelper");
  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await auditScreen(page, "S7 Safety Gate");

  const ring = page.getByTestId("hold-ring");
  await tabTo(page, ring, "S7");

  // A short press does nothing; releasing early empties the ring.
  await hold(page, "Space", 600);
  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await expect(page.getByTestId("hold-ring-fill")).toHaveAttribute(
    "data-progress",
    "0.00",
  );
  // A plain Enter press does not confirm either (no click from the keyboard).
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("safety-gate")).toBeVisible();

  // Held with Space for 2 s: the gate opens and focus moves to the heading.
  await expect(ring).toBeFocused();
  await hold(page, "Space", 2400);
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);
  await expect(
    main(page).getByRole("heading", { level: 1, name: "Felthjelper" }),
  ).toBeFocused();
  await expect(page.getByTestId("scenario-chooser")).toBeVisible();
  await auditScreen(page, "S12 scenario chooser");

  // Scenario 5: a Warning.
  await tabTo(page, page.getByTestId("scenario-5"), "S12");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("risk-check-form")).toBeVisible();
  await auditScreen(page, "S8 risk check (scenario 5)");
  await tabTo(
    page,
    main(page).getByRole("button", { name: "Send", exact: true }),
    "S8",
  );
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("answer-view")).toBeVisible();
  await expect(page.getByTestId("warning-cards")).toBeVisible();
  await auditScreen(page, "S9 answer with a Warning");

  // «Avslutt økta» goes back to the gate; this time it is held with Enter.
  await tabTo(
    page,
    main(page).getByRole("button", { name: "Avslutt økta" }),
    "S9",
  );
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("safety-gate")).toBeVisible();
  await tabTo(page, ring, "S7 again");
  await hold(page, "Enter", 2400);
  await expect(page.getByTestId("safety-gate")).toHaveCount(0);

  // Scenario 4: a Hard Stop.
  await tabTo(page, page.getByTestId("scenario-4"), "S12 again");
  await page.keyboard.press("Space");
  await tabTo(
    page,
    main(page).getByRole("button", { name: "Send", exact: true }),
    "S8 again",
  );
  await page.keyboard.press("Space");
  await expect(page.getByTestId("hard-stop-screen")).toBeVisible();
  await expect(
    page.getByTestId("hard-stop-screen").getByRole("heading").first(),
  ).toBeFocused();
  await auditScreen(page, "S10 Hard Stop");

  await tabTo(
    page,
    main(page).getByRole("button", { name: "Avslutt økta" }),
    "S10",
  );
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("safety-gate")).toBeVisible();
});
