import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

// Story 5.2 (FR-11, FR-12, AR16): the live risk check. The status and check
// routes are mocked, so no model is called. The photo is the real re-encode.

const KEY = "felleklar:v1";
const FIXTURE = fileURLToPath(
  new URL("./fixtures/exif-rotated.jpg", import.meta.url),
);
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

const facts = { diameterCm: 15 };
const answer = {
  reply: "Svar fra maskinen.",
  questions: ["Hva er fluktveien?"],
  planRecap: ["Diameter 15 cm."],
  photoObservations: [],
  facts,
  warnings: [],
  hardStops: [],
};

async function toLiveForm(page: Page) {
  await page.route("**/api/status", (route) =>
    route.fulfill({
      json: { mode: "live", promptVersion: 1, model: "test-model" },
    }),
  );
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
  await expect(page.getByTestId("risk-check-form")).toBeVisible();
}

/** Width and height from the JPEG's SOF segment, and whether any APP1 exists. */
function inspectJpeg(bytes: Buffer) {
  let offset = 2;
  let app1 = false;
  let size: { width: number; height: number } | null = null;
  while (offset < bytes.length) {
    expect(bytes[offset]).toBe(0xff);
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker === 0xe1) app1 = true;
    if (marker >= 0xc0 && marker <= 0xc3) {
      size = {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    if (marker === 0xda) break;
    offset += 2 + length;
  }
  return { app1, size };
}

test("S8 live: notice, form, photo slot and plan; Send waits for the diameter", async ({
  page,
}) => {
  await toLiveForm(page);
  await expect(page.getByTestId("privacy-notice")).toContainText(
    "ekstern KI-tjeneste",
  );
  await expect(page.getByLabel("Planen din")).toBeVisible();
  await expect(page.getByLabel("Legg til ett bilde")).toBeVisible();
  const send = page.getByRole("button", { name: "Send" });
  await expect(send).toBeDisabled();
  await page.getByLabel(/Diameter i brysthøyde/).fill("15");
  await expect(send).toBeEnabled();
});

test("the photo is re-encoded upright, within 1600 px, without EXIF", async ({
  page,
}) => {
  await toLiveForm(page);
  await page.getByTestId("photo-input").setInputFiles(FIXTURE);
  await expect(page.getByTestId("photo-thumbnail")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Fjern bildet exif-rotated.jpg" }),
  ).toBeVisible();

  await page.route("**/api/field-helper/check", (route) =>
    route.fulfill({ json: answer }),
  );
  await page.getByLabel(/Diameter i brysthøyde/).fill("15");
  await page.getByLabel("Planen din").fill("Jeg feller mot nord.");
  const request = page.waitForRequest("**/api/field-helper/check");
  await page.getByRole("button", { name: "Send" }).click();
  const body = (await request).postDataJSON();

  expect(body.scenarioId).toBeNull();
  expect(body.knownFacts).toMatchObject({ diameterCm: 15 });
  expect(body.planText).toBe("Jeg feller mot nord.");
  expect(body.images).toHaveLength(1);

  const jpeg = Buffer.from(body.images[0].dataBase64, "base64");
  expect(jpeg.subarray(0, 2).toString("hex")).toBe("ffd8");
  const { app1, size } = inspectJpeg(jpeg);
  expect(app1).toBe(false);
  // The fixture is 2400x1200 with orientation 6: upright it is portrait.
  expect(size).toEqual({ width: 800, height: 1600 });

  const [top, bottom] = await page.evaluate(async (b64) => {
    const blob = await (await fetch(`data:image/jpeg;base64,${b64}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);
    const at = (y: number) =>
      Array.from(context.getImageData(400, y, 1, 1).data.slice(0, 3));
    return [at(100), at(bitmap.height - 100)];
  }, body.images[0].dataBase64);
  expect(top[0]).toBeGreaterThan(200);
  expect(top[2]).toBeLessThan(80);
  expect(bottom[2]).toBeGreaterThan(200);
  expect(bottom[0]).toBeLessThan(80);

  const view = page.getByTestId("answer-view");
  await expect(view).toContainText("Svar fra maskinen.");
  await expect(view.getByRole("button")).toHaveText(["Ny økt", "Avslutt økta"]);
  await expect(page.getByTestId("photo-thumbnail")).toHaveCount(0);
  await expect(page.getByTestId("photo-input")).toHaveCount(0);
});

test("a second photo replaces the first, and remove empties the slot", async ({
  page,
}) => {
  await toLiveForm(page);
  const input = page.getByTestId("photo-input");
  await input.setInputFiles(FIXTURE);
  await expect(page.getByTestId("photo-thumbnail")).toHaveAttribute(
    "alt",
    "Valgt bilde: exif-rotated.jpg",
  );
  await input.setInputFiles({
    name: "annet.jpg",
    mimeType: "image/jpeg",
    buffer: readFileSync(FIXTURE),
  });
  await expect(page.getByTestId("photo-thumbnail")).toHaveCount(1);
  await expect(page.getByTestId("photo-thumbnail")).toHaveAttribute(
    "alt",
    "Valgt bilde: annet.jpg",
  );
  await page.getByRole("button", { name: "Fjern bildet annet.jpg" }).click();
  await expect(page.getByTestId("photo-thumbnail")).toHaveCount(0);
});

test("an undecodable file is refused with an announced message", async ({
  page,
}) => {
  await toLiveForm(page);
  await page.getByTestId("photo-input").setInputFiles({
    name: "ikke-bilde.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("dette er ikke et bilde"),
  });
  await expect(
    page.getByRole("alert").filter({ hasText: "Vi kunne ikke lese bildet" }),
  ).toBeVisible();
  await expect(page.getByTestId("photo-thumbnail")).toHaveCount(0);
});

test("live mode without a photo sends images: []", async ({ page }) => {
  await toLiveForm(page);
  await page.route("**/api/field-helper/check", (route) =>
    route.fulfill({ json: answer }),
  );
  await page.getByLabel(/Diameter i brysthøyde/).fill("15");
  const request = page.waitForRequest("**/api/field-helper/check");
  await page.getByRole("button", { name: "Send" }).click();
  expect((await request).postDataJSON().images).toEqual([]);
  await expect(page.getByTestId("answer-view")).toBeVisible();
});

test("a Hard Stop from the api is S10 with no AI text", async ({ page }) => {
  await toLiveForm(page);
  await page.route("**/api/field-helper/check", (route) =>
    route.fulfill({
      json: { ...answer, reply: "", hardStops: ["POWER_LINE"] },
    }),
  );
  await page.getByLabel(/Diameter i brysthøyde/).fill("15");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("hard-stop-screen")).toBeVisible();
  await expect(page.getByTestId("answer-bubble")).toHaveCount(0);
});

test("an api error is the one error state, and retry works", async ({
  page,
}) => {
  await toLiveForm(page);
  let fail = true;
  await page.route("**/api/field-helper/check", (route) =>
    fail
      ? route.fulfill({
          status: 502,
          json: { error: { code: "ADAPTER_FAILED", message: "x" } },
        })
      : route.fulfill({ json: answer }),
  );
  await page.getByLabel(/Diameter i brysthøyde/).fill("15");
  await page.getByRole("button", { name: "Send" }).click();
  const error = page.getByTestId("check-error");
  await expect(error).toBeVisible();
  fail = false;
  await error.getByRole("button", { name: "Prøv igjen" }).click();
  await expect(page.getByTestId("answer-view")).toBeVisible();
});
