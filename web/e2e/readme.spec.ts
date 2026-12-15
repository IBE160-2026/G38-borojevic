import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

// The shortcut in README «Hurtigstart for sensor» must keep working: it marks
// the course and the quiz done in localStorage. If the progress format or the
// step ids change, this fails before a grader finds out.

const readme = readFileSync(
  fileURLToPath(new URL("../../README.md", import.meta.url)),
  "utf-8",
);
const snippet = readme.split("```js\n")[1].split("\n")[0].trim();

test("the README shortcut opens the Field Helper and the Quiz", async ({
  page,
}) => {
  expect(snippet).toContain('localStorage.setItem("felleklar:v1"');
  await page.goto("/");
  await page.evaluate(snippet);

  await page.goto("/felthjelper");
  await expect(page.getByTestId("safety-gate")).toBeVisible();

  await page.goto("/kurs");
  await expect(
    page.getByRole("main").getByRole("link", { name: /Barken/ }),
  ).toContainText("åpen");
});
