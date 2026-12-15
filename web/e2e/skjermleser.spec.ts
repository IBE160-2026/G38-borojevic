import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Locator, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 6.1 (#92, NFR7, DR3): what a screen reader gets, checked through the
// accessibility tree. Names, roles, states, live regions and where focus goes,
// as EXPERIENCE.md «Accessibility Floor» asks:
// - the Stump has one text equivalent («N av M ringer er fylt. Quiz låst.
//   Felthjelper låst.»), and the drawing is hidden;
// - each Contents row says its number, title and state (ferdig / du er her /
//   låst);
// - Warning cards and the Hard Stop are assertive live regions, helper replies
//   a polite one;
// - the Hold-ring says «Halvveis.» at 50 % and «Bekreftet. Økta er startet.»
//   when it is done;
// - after a screen change, focus is on the new heading.
// The polite regions for the quiz verdict and the reply are in the page,
// empty, before their text comes (a polite region added with its text is not
// reliably read). Nothing is read twice: the verdict is not also read from its
// visible copy, and the focused «STOPP» is not inside the Hard Stop region.
// This does not replace VoiceOver on a phone: how a real screen reader reads
// and when it speaks stays with the owner (#41, #45, #48, #50, #65, #67, #79).
// api runs in Demo Mode (playwright.config.ts). Nothing is mocked.

const KEY = "felleklar:v1";
const contentDir = fileURLToPath(new URL("../../content/", import.meta.url));

const steps = readdirSync(`${contentDir}course/`)
  .filter((name) => name.endsWith(".md"))
  .map(
    (name) =>
      parse(
        readFileSync(`${contentDir}course/${name}`, "utf-8").split(
          /^---\s*$/m,
        )[1],
      ) as { id: string; order: number; title: string },
  )
  .sort((a, b) => a.order - b.order);
const stepIds = steps.map((step) => step.id);
const N = steps.length;

const gate = JSON.parse(
  readFileSync(`${contentDir}safety/safety-gate.json`, "utf-8"),
) as { holdLabel: string; halfway: string; confirmed: string };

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

/** Writes progress for this browser: the first `done` steps, maybe passed. */
async function seed(page: Page, done: number, passed = false) {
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

const main = (page: Page) => page.getByRole("main");

/** A number read on its own, e.g. a decorative step number that is not hidden. */
const BARE_NUMBER = /- text: "?\d+"?$/m;

/** The Stump's text equivalent, as it is read. */
function stumpText(
  filled: number,
  quiz = "Quiz låst.",
  fh = "Felthjelper låst.",
) {
  return `${filled} av ${N} ringer er fylt. ${quiz} ${fh}`;
}

/**
 * The Stump says its status once on the page, and its drawing is hidden. On
 * the landing the count is visible and the rest is sr-only in a sibling span,
 * so the accessibility tree may put a space before the full stop.
 */
async function expectStumpOnce(page: Page, text: string) {
  const [count, rest] = text.split(/\.\s([\s\S]*)/);
  const pattern = new RegExp(
    `^${escape(count)}\\s?\\.\\s${escape(rest ?? "")}$`,
  );
  const said = page.locator("p", { hasText: /ringer er fylt/ });
  await expect(said).toHaveCount(1);
  await expect(said).toHaveText(pattern);
  // The drawing: aria-hidden, never a Tab stop or a button.
  for (const stump of await page.getByTestId("stump").all()) {
    await expect(stump.locator("svg").first()).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(stump.getByRole("button")).toHaveCount(0);
    await expect(stump.getByRole("link")).toHaveCount(0);
  }
}

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The bank question on screen right now. */
async function shown(page: Page): Promise<BankQuestion> {
  const stem = await main(page).locator("section > p").first().innerText();
  const q = bank.find((b) => b.stem === stem);
  if (!q) throw new Error(`Spørsmålet finnes ikke i banken: ${stem}`);
  return q;
}

/** Answers the shown question rightly or (multiple choice only) wrongly. */
async function answer(page: Page, right: boolean) {
  const q = await shown(page);
  const m = main(page);
  if (q.type === "multiple-choice") {
    const id = right
      ? (q.correct as string)
      : q.options.find((o) => o.id !== q.correct)!.id;
    await m.locator(`input[value="${id}"]`).check();
  } else if (right) {
    const wanted = q.correct as string[];
    for (let target = 0; target < wanted.length; target++) {
      const text = q.options.find((o) => o.id === wanted[target])!.text;
      const items = await m.locator("ol li > span.flex-1").allInnerTexts();
      for (let at = items.indexOf(text); at > target; at--) {
        await m.getByRole("button", { name: `Flytt opp: ${text}` }).click();
      }
    }
  }
  await m.getByRole("button", { name: "Svar", exact: true }).click();
}

/** Starts an attempt from S3 and answers all 20 questions. */
async function takeQuiz(page: Page, right: (n: number) => boolean) {
  await seed(page, N);
  await page.goto("/quiz");
  await main(page).getByRole("button", { name: "Start quizen" }).click();
  for (let n = 1; n <= 20; n++) {
    await expect(
      main(page).getByRole("heading", { name: `Spørsmål ${n} av 20` }),
    ).toBeFocused();
    await answer(page, right(n));
    await main(page)
      .getByRole("button", {
        name: n === 20 ? "Se resultatet" : "Neste spørsmål",
      })
      .click();
  }
}

/** Opens the Field Helper with the Quiz passed: S7, the Safety Gate. */
async function toGate(page: Page) {
  await seed(page, N, true);
  await page.goto("/felthjelper");
  await expect(page.getByTestId("safety-gate")).toBeVisible();
}

/** Holds Space on the Hold-ring until the gate is gone. */
async function passGate(page: Page) {
  await page.getByTestId("hold-ring").focus();
  await page.keyboard.down("Space");
  await expect(page.getByTestId("safety-gate")).toHaveCount(0, {
    timeout: 5000,
  });
  await page.keyboard.up("Space");
}

/** A live region: its role and its politeness. */
async function expectLive(region: Locator, politeness: "polite" | "assertive") {
  await expect(region).toHaveAttribute("aria-live", politeness);
  await expect(region).toHaveAttribute(
    "role",
    politeness === "assertive" ? "alert" : "status",
  );
}

test.use({ viewport: { width: 1280, height: 800 } });

test.describe("S0 landing", () => {
  test("first visit: heading, the stump text once, Start kurset", async ({
    page,
  }) => {
    await seed(page, 0);
    await page.goto("/");
    await expectStumpOnce(page, stumpText(0));
    await expect(main(page)).toMatchAriaSnapshot(`
      - main:
        - heading "Lær å felle et tre, ring for ring." [level=1]
        - paragraph: /0 av ${N} ringer er fylt ?\\. Quiz låst\\. Felthjelper låst\\./
        - link "Start kurset"
        - region "Slik virker det":
          - heading "Slik virker det" [level=2]
          - list:
            - listitem:
              - heading "Kurs" [level=3]
            - listitem:
              - heading "Quiz" [level=3]
            - listitem:
              - heading "Felthjelper" [level=3]
        - region "Ærlig om grensene":
          - heading "Ærlig om grensene" [level=2]
          - list:
            - listitem:
              - strong: Ikke et kursbevis.
            - listitem:
              - strong: Aldri grønt lys.
            - listitem:
              - strong: Aldri mens du sager.
            - listitem:
              - strong: Ikke i stedet for et kurs.
          - paragraph: /Fremgangen lagres bare i denne nettleseren\\..*nullstille fremgangen\\./
    `);
    // The decorative numbers in «Slik virker det» are not read: the <ol> says it.
    expect(
      await main(page)
        .getByRole("region", { name: "Slik virker det" })
        .ariaSnapshot(),
    ).not.toMatch(BARE_NUMBER);
    await expect(page.getByRole("banner")).toContainText("DEMO");
    await expect(
      page.getByRole("contentinfo").getByRole("link"),
    ).toHaveAccessibleName("Kilder og om innholdet");
    // The nav says which layers are locked, in words.
    const nav = page.getByRole("navigation", { name: "Hovedmeny" });
    await expect(nav.getByRole("link", { name: "Quiz låst" })).toBeVisible();
    await expect(
      nav.getByRole("link", { name: "Felthjelper låst" }),
    ).toBeVisible();
  });

  test("returning: Hei igjen, the ring that waits, the stump text once", async ({
    page,
  }) => {
    await seed(page, 2);
    await page.goto("/");
    await expectStumpOnce(page, stumpText(2));
    await expect(main(page)).toMatchAriaSnapshot(`
      - main:
        - heading "Hei igjen. Ring 3 venter." [level=1]
        - paragraph: /2 av ${N} ringer er fylt ?\\. Quiz låst\\. Felthjelper låst\\./
        - 'link "Fortsett der du slapp: ring 3"'
        - link "Se hele innholdet"
    `);
  });
});

test.describe("S1 Innhold", () => {
  test("the stump text, then each row with number, title and state", async ({
    page,
  }) => {
    await seed(page, 2);
    await page.goto("/kurs");
    await expectStumpOnce(page, stumpText(2));

    const list = main(page).getByRole("list").first();
    const rows = list.getByRole("listitem");
    await expect(rows).toHaveCount(N + 2);

    // Done: a link that says «ferdig» and offers to read again.
    await expect(rows.nth(0).getByRole("link")).toHaveAccessibleName(
      `ferdig ${steps[0].title} Ring 1 Les igjen`,
    );
    await expect(rows.nth(1).getByRole("link")).toHaveAccessibleName(
      `ferdig ${steps[1].title} Ring 2 Les igjen`,
    );
    // Current: a link that says «du er her». The bookmark is not read.
    await expect(rows.nth(2).getByRole("link")).toHaveAccessibleName(
      `${steps[2].title} Ring 3 du er her`,
    );
    // Locked: a button that says «låst», opens nothing, and says why.
    for (let i = 3; i < N; i++) {
      await expect(rows.nth(i).getByRole("button")).toHaveAccessibleName(
        `låst ${steps[i].title} Ring ${i + 1}`,
      );
      await expect(rows.nth(i).getByRole("link")).toHaveCount(0);
    }
    // The bark and core rows: «låst» once, not twice (icon and word).
    await expect(rows.nth(N).getByRole("link")).toHaveAccessibleName(
      "Barken: quizen Låst",
    );
    await expect(rows.nth(N + 1).getByRole("link")).toHaveAccessibleName(
      "Kjernen: felthjelperen Låst",
    );

    // The decorative step number, leader and bookmark are hidden.
    expect(await list.ariaSnapshot()).not.toMatch(BARE_NUMBER);

    // A tap on a locked row: the note is announced politely and describes it.
    const locked = rows.nth(3).getByRole("button");
    await expect(locked).toHaveAccessibleDescription("");
    await locked.click();
    await expect(page).toHaveURL("/kurs");
    await expect(locked).toHaveAccessibleDescription(
      "Ta stegene i rekkefølge.",
    );
    await expect(rows.nth(3).locator("[aria-live]")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  test("bark and core rows say «åpen» once the layers are open", async ({
    page,
  }) => {
    await seed(page, N, true);
    await page.goto("/kurs");
    // The bark is open; «Quiz bestått.» is said on the result (S5) only.
    await expectStumpOnce(
      page,
      stumpText(N, "Quiz åpen.", "Felthjelper åpen."),
    );
    const rows = main(page).getByRole("list").first().getByRole("listitem");
    await expect(rows.nth(N).getByRole("link")).toHaveAccessibleName(
      "Barken: quizen åpen",
    );
    await expect(rows.nth(N + 1).getByRole("link")).toHaveAccessibleName(
      "Kjernen: felthjelperen åpen",
    );
  });
});

test.describe("S2 course step", () => {
  test("an open step: header, heading focused, image, values, sources", async ({
    page,
  }) => {
    await seed(page, 0);
    await page.goto(`/kurs/${stepIds[0]}`);
    const h1 = main(page).getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(steps[0].title);
    await expect(h1).toBeFocused();

    // Header: «‹ Innhold», «Steg 1 av N» (not «1/N») and the stump text once.
    const banner = page.getByRole("banner");
    await expect(banner).toMatchAriaSnapshot(`
      - banner:
        - link "‹ Innhold"
        - text: Steg 1 av ${N}
        - paragraph: ${stumpText(0)}
    `);
    await expect(banner.getByText(`1/${N}`)).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expectStumpOnce(page, stumpText(0));

    const article = main(page).getByRole("article");
    // Heading, image, the key values as a list, then the sources as a list.
    await expect(article).toMatchAriaSnapshot(`
      - article:
        - heading "${steps[0].title}" [level=1]
        - img
        - list:
          - listitem
        - list:
          - listitem:
            - link /^Kilde:\\s/
    `);
    // Every illustration has a text alternative.
    const img = article.getByRole("img");
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAccessibleName(/\S{10,}/);
    // Sources are named «Kilde: …», without the decorative «›».
    for (const link of await article
      .getByRole("link", { name: /^Kilde: / })
      .all()) {
      await expect(link).not.toHaveAccessibleName(/›/);
    }
    await expect(
      article.getByRole("link", { name: /^Kilde: / }).first(),
    ).toBeVisible();
    await expect(
      article.getByRole("button", { name: "Ferdig, neste ring" }),
    ).toBeVisible();
  });

  test("Ferdig, neste ring moves focus to the next step's heading", async ({
    page,
  }) => {
    await seed(page, 1);
    await page.goto(`/kurs/${stepIds[1]}`);
    await main(page)
      .getByRole("button", { name: "Ferdig, neste ring" })
      .click();
    await expect(page).toHaveURL(`/kurs/${stepIds[2]}`);
    const h1 = main(page).getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(steps[2].title);
    await expect(h1).toBeFocused();
  });

  test("reading again: the note is read before the button", async ({
    page,
  }) => {
    await seed(page, 2);
    await page.goto(`/kurs/${stepIds[0]}`);
    await expect(main(page).getByRole("article")).toMatchAriaSnapshot(`
      - article:
        - paragraph: Du leser igjen. Fremgangen din endres ikke.
        - button "Ferdig, tilbake til Innhold"
    `);
  });

  test("a locked step: heading focused, «Låst» and why, the way on", async ({
    page,
  }) => {
    await seed(page, 2);
    await page.goto(`/kurs/${stepIds[3]}`);
    const h1 = main(page).getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(steps[3].title);
    await expect(h1).toBeFocused();
    await expect(main(page)).toMatchAriaSnapshot(`
      - main:
        - article:
          - heading "${steps[3].title}" [level=1]
          - paragraph:
            - img "Låst"
            - text: Ta stegene i rekkefølge.
          - 'link "Fortsett: ring 3"'
    `);
  });
});

test("S3 locked: the stump text, «Låst» and the way back", async ({ page }) => {
  await seed(page, 2);
  await page.goto("/quiz");
  await expectStumpOnce(page, stumpText(2));
  await expect(main(page)).toMatchAriaSnapshot(`
    - main:
      - heading "Quiz" [level=1]
      - paragraph: ${stumpText(2)}
      - paragraph:
        - img "Låst"
        - text: Låst til ring ${N} er fylt.
      - 'link "Fortsett: ring 3"'
  `);
  await expect(main(page).getByRole("button")).toHaveCount(0);
});

test("S4: a question is a named radio group, feedback is polite", async ({
  page,
}) => {
  await seed(page, N);
  await page.goto("/quiz");
  await expectStumpOnce(page, stumpText(N, "Quiz åpen."));
  await main(page).getByRole("button", { name: "Start quizen" }).click();

  // Find a multiple-choice question; answer order questions on the way.
  let q = await shown(page);
  for (let n = 1; q.type !== "multiple-choice"; n++) {
    await answer(page, true);
    await main(page).getByRole("button", { name: "Neste spørsmål" }).click();
    await expect(
      main(page).getByRole("heading", { name: `Spørsmål ${n + 1} av 20` }),
    ).toBeFocused();
    q = await shown(page);
  }
  const heading = main(page).getByRole("heading", {
    name: /^Spørsmål \d+ av 20$/,
  });
  await expect(heading).toBeFocused();
  const group = main(page).getByRole("group", { name: "Svaralternativer" });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(q.options.length);
  for (let i = 0; i < q.options.length; i++) {
    await expect(radios.nth(i)).toHaveAccessibleName(
      `${"ABCDEF"[i]} ${q.options[i].text}`,
    );
  }

  // Before «Svar» the polite region is there and empty, so the feedback is a
  // change to it (a region added with its text is not reliably read).
  const live = main(page).getByRole("status");
  await expect(live).toHaveCount(1);
  await expectLive(live, "polite");
  await expect(live).toHaveText("");

  await answer(page, false);
  const correct = q.options.findIndex((o) => o.id === q.correct);
  const verdict = `Feil svar. Riktig svar er ${"ABCDEF"[correct]}.`;
  await expect(live).toHaveText(verdict);
  // Read once: the visible «Feil svar.» is hidden, and the region is where it
  // stands, after the options and before the button, so browsing finds it.
  await expect(
    main(page).getByText("Feil svar.", { exact: true }),
  ).toBeVisible();
  const tree = await main(page).ariaSnapshot();
  expect(tree.match(/Feil svar/g)).toHaveLength(1);
  expect(tree).toContain(`- status: ${verdict}`);
  expect(tree.indexOf("- status:")).toBeGreaterThan(
    tree.indexOf("Svaralternativer"),
  );
  expect(tree.indexOf("- status:")).toBeLessThan(
    tree.indexOf('button "Neste spørsmål"'),
  );
  // The marks say it in words, not colour: the icons are hidden next to them.
  await expect(group).toContainText("Riktig svar");
  await expect(group).toContainText("Ditt svar");
  await expect(group.getByRole("img")).toHaveCount(0);
  await expect(
    main(page).getByRole("button", { name: "Neste spørsmål" }),
  ).toBeFocused();
});

test("S4: order cards name the card they move, a move is announced", async ({
  page,
}) => {
  await seed(page, N);
  await page.goto("/quiz");
  await main(page).getByRole("button", { name: "Start quizen" }).click();
  let q = await shown(page);
  for (let n = 1; q.type !== "order"; n++) {
    await answer(page, true);
    await main(page).getByRole("button", { name: "Neste spørsmål" }).click();
    await expect(
      main(page).getByRole("heading", { name: `Spørsmål ${n + 1} av 20` }),
    ).toBeFocused();
    q = await shown(page);
  }
  const texts = await main(page).locator("ol li > span.flex-1").allInnerTexts();
  await expect(
    main(page).getByRole("button", { name: `Flytt ned: ${texts[0]}` }),
  ).toBeVisible();
  await expect(
    main(page).getByRole("button", { name: `Flytt opp: ${texts[1]}` }),
  ).toBeVisible();
  const live = main(page).getByRole("status");
  await expectLive(live, "polite");
  await main(page)
    .getByRole("button", { name: `Flytt opp: ${texts[1]}` })
    .click();
  await expect(live).toHaveText(
    `${texts[1]}: flyttet til plass 1 av ${texts.length}.`,
  );

  // The verdict comes in the same region and is read once.
  await answer(page, true);
  await expect(live).toHaveText("Riktig rekkefølge.");
  await expect(main(page).getByText("Riktig.", { exact: true })).toBeVisible();
  const tree = await main(page).ariaSnapshot();
  expect(tree.match(/Riktig\./g)).toBeNull();
  expect(tree.match(/Riktig rekkefølge\./g)).toHaveLength(1);
  expect(tree.indexOf("- status:")).toBeLessThan(
    tree.indexOf('button "Neste spørsmål"'),
  );
});

test("S5 passed: score focused, verdict as its description", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await takeQuiz(page, () => true);
  const score = main(page).getByRole("heading", { name: "20 av 20" });
  await expect(score).toBeFocused();
  await expect(score).toHaveAccessibleDescription("Quiz bestått.");
  await expectStumpOnce(
    page,
    `${N} av ${N} ringer er fylt. Quiz bestått. Felthjelper åpen. 20 av 20 svar var riktige.`,
  );
  await expect(
    main(page).getByRole("link", { name: "Gå til Felthjelperen" }),
  ).toBeVisible();
});

test("S5 failed: score and verdict, knots as ring, topic and question", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await takeQuiz(page, () => false);
  const score = main(page).getByRole("heading", { name: / av 20$/ });
  await expect(score).toBeFocused();
  await expect(score).toHaveAccessibleDescription(
    "Ikke bestått. Kravet er 19 av 20.",
  );
  const stump = page.locator("p", { hasText: /ringer er fylt/ });
  await expect(stump).toHaveCount(1);
  await expect(stump).toContainText("Knuter på");
  const section = main(page).getByRole("heading", { name: "Det du bommet på" });
  await expect(section).toBeVisible();
  const knots = main(page).getByRole("link", {
    name: /^Ring \d+ · .+ · Spørsmål \d+$/,
  });
  expect(await knots.count()).toBeGreaterThan(0);
  // The «›» is decoration; the name ends with the question number.
  for (const link of await knots.all()) {
    await expect(link).not.toHaveAccessibleName(/›/);
  }
  await expect(
    main(page).getByRole("button", { name: "Prøv igjen" }),
  ).toBeVisible();
});

test("S6 locked Field Helper: heading, stump text once, «Låst» and why", async ({
  page,
}) => {
  await seed(page, N);
  await page.goto("/felthjelper");
  await expectStumpOnce(page, stumpText(N, "Quiz åpen."));
  await expect(main(page)).toMatchAriaSnapshot(`
    - main:
      - heading "Felthjelper" [level=1]
      - paragraph: ${stumpText(N, "Quiz åpen.")}
      - paragraph:
        - img "Låst"
        - text: Felthjelperen åpner når du har bestått quizen.
      - link "Ta quizen"
  `);
});

test("S7: the Hold-ring is named, says «Halvveis.» and then «Bekreftet.»", async ({
  page,
}) => {
  await toGate(page);
  await expect(main(page)).toMatchAriaSnapshot(`
    - main:
      - status
      - region "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.":
        - heading "Felthjelper" [level=1]
        - heading "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE." [level=2]
        - button "${gate.holdLabel}"
        - status
        - link "Ikke nå · tilbake til kurset"
  `);
  const ring = main(page).getByRole("button", { name: gate.holdLabel });
  // The progress region is mounted and empty before the hold starts.
  const said = main(page).getByRole("status").first();
  await expectLive(said, "polite");
  await expect(said).toHaveText("");

  // A tap says how long to hold, politely.
  const hint = page.getByTestId("hold-hint");
  await expectLive(hint, "polite");
  await ring.click();
  await expect(hint).toHaveText("Hold i 2 sekunder.");

  // Record every text the region gets during the hold: «Halvveis.» lasts
  // about a second, too short to catch reliably by polling.
  await said.evaluate((el) => {
    const w = window as unknown as { said: string[] };
    w.said = [];
    new MutationObserver(() => {
      const text = el.textContent ?? "";
      if (text && w.said.at(-1) !== text) w.said.push(text);
    }).observe(el, { childList: true, subtree: true, characterData: true });
  });
  await ring.focus();
  await page.keyboard.down("Space");
  await expect(said).toHaveText(gate.confirmed, { timeout: 5000 });
  await page.keyboard.up("Space");
  // Said once each, in order, by the same region; it outlives the gate.
  expect(
    await page.evaluate(() => (window as unknown as { said: string[] }).said),
  ).toEqual([gate.halfway, gate.confirmed]);
  await expectLive(said, "polite");
  await expect(
    main(page).getByRole("heading", { level: 1, name: "Felthjelper" }),
  ).toBeFocused();
});

test("S12 and S8: the scenario chooser and the read-only form", async ({
  page,
}) => {
  await toGate(page);
  await passGate(page);
  const chooser = page.getByTestId("scenario-chooser");
  await expect(chooser).toMatchAriaSnapshot(`
    - region "Velg et testscenario":
      - heading "Velg et testscenario" [level=2]
      - list:
        - listitem:
          - button /^1 · .+/
    `);
  const buttons = chooser.getByRole("button");
  const count = await buttons.count();
  for (let i = 0; i < count; i++) {
    await expect(buttons.nth(i)).toHaveAccessibleName(
      new RegExp(`^${i + 1} · \\S`),
    );
  }

  await page.getByTestId("scenario-5").click();
  await expect(
    main(page).getByRole("heading", { level: 1, name: "Felthjelper" }),
  ).toBeFocused();
  // The answers are a description list: each term with its value.
  const form = page.getByTestId("risk-check-form");
  await expect(form.getByRole("term").first()).toBeVisible();
  expect(await form.getByRole("term").count()).toBe(
    await form.getByRole("definition").count(),
  );
  await expect(main(page).getByRole("textbox")).toHaveCount(0);
  await expect(
    main(page).getByRole("button", { name: "Send", exact: true }),
  ).toBeVisible();
});

test("S9: a Warning is assertive and named, the reply is polite", async ({
  page,
}) => {
  await toGate(page);
  await passGate(page);
  await page.getByTestId("scenario-5").click();
  // Before Send the reply region is in the page and empty. It is marked here;
  // the mark is still on it after the answer only if it is the same element,
  // so the reply is a change to a region that was there, not a new one.
  const empty = main(page).getByRole("status").filter({ hasText: /^$/ });
  await expect(empty).toHaveCount(1);
  await expectLive(empty, "polite");
  await empty.evaluate((el) => el.setAttribute("data-e2e", "reply"));
  await main(page).getByRole("button", { name: "Send", exact: true }).click();
  const answer = page.getByTestId("answer-view");
  await expect(answer).toBeVisible();
  const marked = main(page).locator('[data-e2e="reply"]');
  await expect(marked).toHaveCount(1);
  await expect(marked).toContainText("FELTHJELPER · EN MASKIN");

  const cards = page.getByTestId("warning-cards");
  const alert = cards.getByRole("alert");
  await expect(alert).toHaveCount(1);
  await expectLive(alert, "assertive");
  await expect(alert).toMatchAriaSnapshot(`
    - alert:
      - heading "1 advarsel · står her hele økta" [level=2]
      - list:
        - listitem:
          - img "Advarsel"
          - paragraph: Diameter 20 cm eller mer
          - paragraph: /Treet på 45 cm/
  `);

  // The reply is one polite region, apart from the Warning.
  const reply = answer.getByRole("status");
  await expect(reply).toHaveCount(1);
  await expectLive(reply, "polite");
  await expect(reply).toContainText("FELTHJELPER · EN MASKIN");
  await expect(reply).toContainText("Slik forstår jeg planen din");
  await expect(reply).not.toContainText("advarsel");
  await expect(reply).toHaveAttribute("data-e2e", "reply");
  // The Warning is not inside the reply, so it is not read twice.
  await expect(alert.getByRole("status")).toHaveCount(0);
});

test("S10: the Hard Stop is assertive, its heading focused and read once", async ({
  page,
}) => {
  await toGate(page);
  await passGate(page);
  await page.getByTestId("scenario-4").click();
  await main(page).getByRole("button", { name: "Send", exact: true }).click();
  const stop = page.getByTestId("hard-stop-screen");
  await expect(stop).toBeVisible();
  const heading = stop.getByRole("heading", { level: 1, name: "STOPP" });
  await expect(heading).toBeFocused();

  const alert = stop.getByRole("alert");
  await expect(alert).toHaveCount(1);
  await expectLive(alert, "assertive");
  // The region says the referral. The focused heading is outside it, so
  // «STOPP» is read once, as the heading.
  await expect(alert).toMatchAriaSnapshot(`
    - alert:
      - list:
        - listitem:
          - paragraph: Strømledning i fallsonen
          - paragraph: /^Kontakt netteier\\. Ikke fell selv\\./
      - paragraph: Ingen flere råd om denne fellingen.
  `);
  await expect(alert.getByRole("heading")).toHaveCount(0);
  await expect(stop).toMatchAriaSnapshot(`
    - img "Kryss over trestubbe"
    - heading "STOPP" [level=1]
    - alert
  `);
  // Only one h1 on the page: the stop replaces the session heading.
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    stop.getByRole("button", { name: "Avslutt økta" }),
  ).toBeVisible();
  await expect(
    stop.getByRole("link", { name: "Les hva du gjør når noe går galt" }),
  ).toBeVisible();
});

test("/kilder: one h1, sections as regions, links say they open the source", async ({
  page,
}) => {
  await page.goto("/kilder");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Kilder og om innholdet",
  );
  await expect(main(page)).toMatchAriaSnapshot(`
    - main:
      - heading "Kilder og om innholdet" [level=1]
      - region "Om innholdet":
        - heading "Om innholdet" [level=2]
      - region /.+/:
        - heading [level=2]
        - list:
          - listitem:
            - link /\\(åpner kildens nettsted\\)$/
  `);
  const external = main(page).getByRole("link", {
    name: /\(åpner kildens nettsted\)$/,
  });
  expect(await external.count()).toBeGreaterThan(10);
});

test("404: one h1 and the way home", async ({ page }) => {
  const response = await page.goto("/finnes-ikke");
  expect(response?.status()).toBe(404);
  await expect(main(page)).toMatchAriaSnapshot(`
    - main:
      - heading "Fant ikke siden" [level=1]
      - paragraph: Adressen finnes ikke i Felleklar.
      - paragraph:
        - link "Til forsiden"
  `);
});
