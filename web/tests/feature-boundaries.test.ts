import path from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { beforeAll, describe, expect, it } from "vitest";

// Story 1.3 (AR24, AR27, #25): a feature folder never imports another feature.
// The bad file exists only in memory, so no bad import is ever committed.

const webDir = fileURLToPath(new URL("..", import.meta.url));
const badFile = path.join(webDir, "features", "course", "Bad.ts");
const boundaryRules = ["no-restricted-imports", "no-restricted-syntax"];

let eslint: ESLint;

beforeAll(() => {
  eslint = new ESLint({ cwd: webDir });
});

async function lintErrors(code: string) {
  const [result] = await eslint.lintText(code, { filePath: badFile });
  // A parse or config failure would make every "allowed" case pass vacuously.
  expect(result.messages.filter((m) => m.fatal)).toEqual([]);
  return result.messages.filter(
    (m) => m.ruleId && boundaryRules.includes(m.ruleId),
  );
}

const staticImport = (specifier: string) =>
  lintErrors(`import { y } from "${specifier}";\n\nexport const x = y;\n`);

const dynamicImport = (specifier: string) =>
  lintErrors(`export const load = () => import("${specifier}");\n`);

describe("feature boundaries", () => {
  it.each(["@/features/quiz/y", "../quiz/y", "../../features/quiz/y"])(
    "features/course may not import %s",
    async (specifier) => {
      const errors = await staticImport(specifier);
      expect(errors).toHaveLength(1);
      expect(errors[0].ruleId).toBe("no-restricted-imports");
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
      expect(await staticImport(specifier)).toHaveLength(1);
    },
    30_000,
  );

  it.each(["@/lib/quiz", "@/components/ui", "./steps", "../course/steps"])(
    "features/course may import %s",
    async (specifier) => {
      expect(await staticImport(specifier)).toHaveLength(0);
    },
    30_000,
  );

  it("features/course may not dynamically import features/quiz", async () => {
    const errors = await dynamicImport("@/features/quiz/y");
    expect(errors).toHaveLength(1);
    expect(errors[0].ruleId).toBe("no-restricted-syntax");
    expect(errors[0].severity).toBe(2);
    expect(errors[0].message).toContain(
      "features/course may not import features/quiz",
    );
  }, 30_000);

  it("features/course may dynamically import @/lib/quiz", async () => {
    expect(await dynamicImport("@/lib/quiz")).toHaveLength(0);
  }, 30_000);
});
