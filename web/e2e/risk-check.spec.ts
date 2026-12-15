import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 4.5 (FR-11, FR-12, AR23, AR25): the demo flow on the real api. After
// the gate: S12, then S8 (read-only), then S9 or S10. Only the
// failure cases mock the check route.

const KEY = "felleklar:v1";
const courseDir = fileURLToPath(
  new URL("../../content/course/", import.meta.url),
);
const stepIds = readdirSync(courseDir)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const text = readFileSync(`${courseDir}${name}`, "utf-8");
    return parse(text.split(/^---\s*$/m)[1]) as { id: string; order: number };
  })
  .sort((a, b) => a.order - b.order)
  .map((step) => step.id);
const scenarioCount = readdirSync(
  fileURLToPath(new URL("../../content/test-scenarios/", import.meta.url)),
  { withFileTypes: true },
).filter((entry) => entry.isDirectory()).length;

type Mode = "demo" | "down";

async function toChooser(page: Page, mode: Mode = "demo") {
  if (mode === "down") {
    await page.route("**/api/status", (route) => route.abort());
  }
  await page.goto("/kurs");
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [
      KEY,
      JSON.stringify({
        version: 1,
        completedStepIds: stepIds,
        quizPassedAt: "2026-12-15T10:00:00.000Z",
        lastAttemptQuestionIds: [],
      }),
    ],
  );
  await page.goto("/felthjelper");
  await page.waitForLoadState("networkidle");
  const ring = page.getByTestId("hold-ring");
  const box = (await ring.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(2400);
  await page.mouse.up();
}

const badge = (page: Page) => page.getByTestId("demo-badge");
const pick = (page: Page, n: number) =>
  page.getByTestId(`scenario-${n}`).click();

test("S12 lists every scenario, the header says DEMO", async ({ page }) => {
  await toChooser(page);
  await expect(page.getByTestId("scenario-chooser")).toBeVisible();
  await expect(
    page.getByTestId("scenario-chooser").getByRole("button"),
  ).toHaveCount(scenarioCount);
  await expect(page.getByTestId("scenario-5")).toContainText("5 · Gran 45 cm");
  await expect(badge(page)).toHaveText("DEMO · uten KI-nøkkel");
});

test("picking a scenario shows the read-only form, and Send gives the answer", async ({
  page,
}) => {
  await toChooser(page);
  await pick(page, 5);
  await expect(badge(page)).toHaveText("DEMO · testscenario 5");
  await expect(page.getByTestId("risk-check-form")).toBeVisible();
  await expect(page.getByTestId("value-diameterCm")).toHaveText("45 cm");
  await expect(page.getByTestId("photo-slot")).toContainText(
    "Bilde til testscenario 5",
  );
  await expect(page.getByRole("textbox")).toHaveCount(0);

  const request = page.waitForRequest("**/api/field-helper/check");
  await page.getByRole("button", { name: "Send" }).click();
  const body = (await request).postDataJSON();
  expect(body.images).toEqual([]);
  expect(body.knownFacts).toEqual({ diameterCm: 45 });
  expect(body.scenarioId).toBe("ts-05-gran-45-cm");

  const answer = page.getByTestId("answer-view");
  await expect(answer).toBeVisible();
  await expect(answer).toContainText("FELTHJELPER · EN MASKIN");
  await expect(answer).toContainText("DEMO");
  await expect(answer).toContainText("Tenk gjennom før du sager");
  await expect(answer).toContainText("Slik forstår jeg planen din");
  const cards = page.getByTestId("warning-cards");
  await expect(cards).toContainText("1 advarsel · står her hele økta");
  await expect(cards).toContainText("Treet på 45 cm");
  await expect(cards.getByRole("img", { name: "Advarsel" })).toBeVisible();
  await expect(cards.getByRole("button")).toHaveCount(0);
  await expect(cards.getByRole("alert")).toHaveCount(1);
  await expect(answer.getByRole("button")).toHaveText([
    "Ny økt",
    "Avslutt økta",
  ]);
});

test("a Hard Stop is the S10 screen: STOPP, referral, one button, one link", async ({
  page,
}) => {
  await toChooser(page);
  await pick(page, 4);
  let checks = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/field-helper/check")) checks += 1;
  });
  await page.getByRole("button", { name: "Send" }).click();
  const stop = page.getByTestId("hard-stop-screen");
  await expect(stop).toContainText("Kontakt netteier. Ikke fell selv.");
  await expect(stop).toContainText("Ingen flere råd om denne fellingen.");
  await expect(page.getByRole("heading", { name: "STOPP" })).toBeFocused();
  await expect(page.getByTestId("saw-off-strip")).toBeVisible();
  await expect(page.getByTestId("answer-bubble")).toHaveCount(0);
  await expect(page.getByTestId("plan-bubble")).toHaveCount(0);
  await expect(page.getByTestId("warning-cards")).toHaveCount(0);
  await expect(stop.getByRole("button")).toHaveText(["Avslutt økta"]);
  await expect(stop.getByRole("link")).toHaveCount(1);
  await expect(stop.getByRole("link")).toHaveAttribute(
    "href",
    "/kurs/step-nar-noe-gar-galt",
  );
  await expect(page.getByRole("textbox")).toHaveCount(0);
  expect(checks).toBe(1);
  await stop.getByRole("button", { name: "Avslutt økta" }).click();
  await expect(page.getByTestId("safety-gate")).toBeVisible();
});

test("a scenario without diameter can still be sent", async ({ page }) => {
  await toChooser(page);
  await pick(page, 9);
  await expect(page.getByTestId("value-diameterCm")).toHaveText("Ikke oppgitt");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("hard-stop-screen")).toContainText(
    "Slå av motorsagen før noe annet.",
  );
});

test("Ny økt and Avslutt økta both return to the gate", async ({ page }) => {
  for (const name of ["Ny økt", "Avslutt økta"]) {
    await toChooser(page);
    await pick(page, 5);
    await page.getByRole("button", { name: "Send" }).click();
    await page.getByRole("button", { name }).click();
    await expect(page.getByTestId("safety-gate")).toBeVisible();
    await expect(page.getByTestId("saw-off-strip")).toHaveCount(0);
    await expect(badge(page)).toHaveText("DEMO · uten KI-nøkkel");
  }
});

test("an api error shows the error text and no AI text, and retry works", async ({
  page,
}) => {
  await toChooser(page);
  await pick(page, 5);
  let fail = true;
  await page.route("**/api/field-helper/check", (route) =>
    fail
      ? route.fulfill({
          status: 502,
          json: { error: { code: "ADAPTER_FAILED", message: "x" } },
        })
      : route.continue(),
  );
  await page.getByRole("button", { name: "Send" }).click();
  const error = page.getByTestId("check-error");
  await expect(error).toContainText(
    "Felthjelperen svarte ikke. Ingen bilder er lagret.",
  );
  await expect(page.getByTestId("answer-bubble")).toHaveCount(0);
  fail = false;
  await error.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByTestId("answer-view")).toBeVisible();
});

test("a slow reply shows the notice at 30 s and the error at 55 s", async ({
  page,
}) => {
  await page.clock.install();
  await toChooser(page);
  await pick(page, 5);
  await page.route("**/api/field-helper/check", () => {
    // Never answered: the clock decides.
  });
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("waiting-bubble")).toContainText(
    "Felthjelperen leser bildene",
  );
  await expect(page.getByTestId("slow-notice")).toHaveCount(0);
  await page.clock.fastForward(31_000);
  await expect(page.getByTestId("slow-notice")).toHaveText(
    "Dette tar lengre tid enn vanlig.",
  );
  await expect(page.getByRole("button", { name: "Prøv igjen" })).toBeVisible();
  await page.clock.fastForward(25_000);
  await expect(page.getByTestId("check-error")).toBeVisible();
});

test("when /api/status fails there is an error state, never Demo Mode", async ({
  page,
}) => {
  await toChooser(page, "down");
  await expect(page.getByTestId("status-error")).toBeVisible();
  await expect(page.getByRole("button", { name: "Prøv igjen" })).toBeVisible();
  await expect(page.getByTestId("scenario-chooser")).toHaveCount(0);
  await expect(badge(page)).toHaveCount(0);
});
