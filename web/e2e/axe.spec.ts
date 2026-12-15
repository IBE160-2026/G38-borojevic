// Axe (WCAG 2.1 A/AA and best practice) on every screen of the Story 6.1
// walkthrough, at 360 px and 1280 px. Any violation fails the test.
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const contentDir = fileURLToPath(new URL("../../content/", import.meta.url));

function ids(): string[] {
  const dir = `${contentDir}course/`;
  return readdirSync(dir)
    .filter((n) => n.endsWith(".md"))
    .map((n) => {
      const head = readFileSync(`${dir}${n}`, "utf-8").split(/^---\s*$/m)[1];
      return {
        id: /^id:\s*(.+)$/m.exec(head)![1].trim(),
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
      "felleklar:v1",
      JSON.stringify({
        version: 1,
        completedStepIds: ids().slice(0, done),
        quizPassedAt: passed ? "2026-12-15T10:00:00.000Z" : null,
        lastAttemptQuestionIds: [],
      }),
    ],
  );
}

async function scan(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(700);
  await page.addScriptTag({ path: AXE });
  const res = await page.evaluate(async () => {
    // @ts-expect-error axe is injected
    const r = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"],
      },
    });
    return r.violations.map(
      (v: {
        id: string;
        impact: string;
        help: string;
        nodes: { target: string[]; failureSummary: string }[];
      }) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes
          .slice(0, 4)
          .map(
            (n) =>
              n.target.join(" ") +
              " :: " +
              n.failureSummary.replace(/\s+/g, " ").slice(0, 220),
          ),
      }),
    );
  });
  expect(res, `axe on ${label}`).toEqual([]);
}

for (const size of [
  { name: "360", width: 360, height: 780 },
  { name: "1280", width: 1280, height: 900 },
]) {
  test.describe(`axe ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test("static screens", async ({ page }) => {
      test.setTimeout(240_000);
      const s = ids();
      await page.goto("/");
      await scan(page, `${size.name} S0 new`);
      await seed(page, 5, false);
      await page.goto("/");
      await scan(page, `${size.name} S0 returning`);
      await page.goto("/kurs");
      await scan(page, `${size.name} S1 kurs`);
      await page.goto(`/kurs/${s[0]}`);
      await scan(page, `${size.name} S2 read step`);
      await page.goto(`/kurs/${s[5]}`);
      await scan(page, `${size.name} S2 current step`);
      await page.goto(`/kurs/${s[s.length - 1]}`);
      await scan(page, `${size.name} S2 locked step`);
      await page.goto("/quiz");
      await scan(page, `${size.name} S3 quiz locked`);
      await page.goto("/felthjelper");
      await scan(page, `${size.name} felthjelper locked`);
      await page.goto("/kilder");
      await scan(page, `${size.name} S11 kilder`);
      await page.goto("/finnes-ikke");
      await scan(page, `${size.name} 404`);
    });

    test("quiz", async ({ page }) => {
      test.setTimeout(240_000);
      await seed(page, ids().length, false);
      await page.goto("/quiz");
      await scan(page, `${size.name} S3 quiz unlocked`);
      const main = page.getByRole("main");
      await main.getByRole("button", { name: "Start quizen" }).click();
      await scan(page, `${size.name} S4 question`);
      for (let i = 1; i <= 20; i++) {
        const radio = main.locator('input[type="radio"]').first();
        if (await radio.count()) await radio.check();
        await main.getByRole("button", { name: "Svar", exact: true }).click();
        if (i === 1) await scan(page, `${size.name} S4 feedback`);
        await main
          .getByRole("button", {
            name: i === 20 ? "Se resultatet" : "Neste spørsmål",
          })
          .click();
      }
      await scan(page, `${size.name} S5 result`);
    });

    test("field helper", async ({ page }) => {
      test.setTimeout(240_000);
      await seed(page, ids().length, true);
      await page.goto("/felthjelper");
      await scan(page, `${size.name} S7 gate`);
      const ring = page.getByTestId("hold-ring");
      await ring.focus();
      await page.keyboard.down("Space");
      await page.waitForTimeout(2400);
      await page.keyboard.up("Space");
      await scan(page, `${size.name} S12 chooser`);
      await page.getByTestId("scenario-5").click();
      await scan(page, `${size.name} S8 form`);
      await page.getByRole("button", { name: "Send", exact: true }).click();
      await page.getByTestId("answer-view").waitFor();
      await scan(page, `${size.name} S9 warning answer`);
      await page.getByRole("button", { name: "Avslutt økta" }).click();
      await ring.focus();
      await page.keyboard.down("Enter");
      await page.waitForTimeout(2400);
      await page.keyboard.up("Enter");
      await page.getByTestId("scenario-4").click();
      await page.getByRole("button", { name: "Send", exact: true }).click();
      await page.getByTestId("hard-stop-screen").waitFor();
      await scan(page, `${size.name} S10 hard stop`);
    });
  });
}
