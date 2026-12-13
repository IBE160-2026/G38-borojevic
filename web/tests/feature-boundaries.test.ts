import path from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { beforeAll, describe, expect, it } from "vitest";

// Story 1.3 (AR24, AR27, #25): a feature folder never imports another feature.
// The bad file exists only in memory, so no bad import is ever committed.

const webDir = fileURLToPath(new URL("..", import.meta.url));
const badFile = path.join(webDir, "features", "course", "Bad.ts");

let eslint: ESLint;

beforeAll(() => {
  eslint = new ESLint({ cwd: webDir });
});

async function boundaryErrors(specifier: string) {
  const [result] = await eslint.lintText(
    `import { y } from "${specifier}";\n\nexport const x = y;\n`,
    { filePath: badFile },
  );
  return result.messages.filter((m) => m.ruleId === "no-restricted-imports");
}

describe("feature boundaries (no-restricted-imports)", () => {
  it.each(["@/features/quiz/y", "../quiz/y", "../../features/quiz/y"])(
    "features/course may not import %s",
    async (specifier) => {
      const errors = await boundaryErrors(specifier);
      expect(errors).toHaveLength(1);
      expect(errors[0].severity).toBe(2);
      expect(errors[0].message).toContain(
        "features/course may not import features/quiz",
      );
    },
    30_000,
  );

  it.each([
    "@/features/field-helper",
    "../field-helper",
    "../../features/field-helper/chat",
  ])(
    "features/course may not import %s either",
    async (specifier) => {
      expect(await boundaryErrors(specifier)).toHaveLength(1);
    },
    30_000,
  );

  it.each(["@/lib/quiz", "@/components/ui", "./steps", "../course/steps"])(
    "features/course may import %s",
    async (specifier) => {
      expect(await boundaryErrors(specifier)).toHaveLength(0);
    },
    30_000,
  );
});
