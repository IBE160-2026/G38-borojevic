import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { sourceFiles, webDir } from "./source-files";

// Story 1.3 (UX-DR1, AR24): globals.css resets Tailwind's default colors,
// type sizes, radii, fonts and breakpoints. A default utility then produces no
// CSS at all, silently. These scans catch the common ones in source.

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

const droppedDefaults: [string, RegExp][] = [
  ["breakpoint other than lg:", /(?<![\w-])(?:(?:max|min)-)?(?:sm|md|xl|2xl):/],
  ["default text size", /(?<![\w-])text-(?:xs|sm|base|lg|\d*xl)(?![\w-])/],
  ["default palette color", new RegExp(`-(?:${palette})-\\d{2,3}(?![\\w])`)],
  ["white or black", /-(?:white|black)(?![\w-])/],
  ["font-mono", /(?<![\w-])font-mono(?![\w-])/],
];

// Generated from the api's OpenAPI schema, never hand-edited.
const scanned = sourceFiles().filter((file) => !file.endsWith(".d.ts"));

describe("no Tailwind defaults that the theme reset removed", () => {
  it.each([
    ["md:flex", "breakpoint other than lg:"],
    ["max-sm:hidden", "breakpoint other than lg:"],
    ["2xl:px-4", "breakpoint other than lg:"],
    ["text-sm", "default text size"],
    ["text-2xl", "default text size"],
    ["text-gray-500", "default palette color"],
    ["bg-white", "white or black"],
    ["font-mono", "font-mono"],
  ])("the scan catches %s", (sample, kind) => {
    const pattern = droppedDefaults.find(([name]) => name === kind)![1];
    expect(sample).toMatch(pattern);
  });

  it.each([
    "lg:block",
    "text-label",
    "text-heading-1",
    "text-meta",
    "text-on-moss",
    "bg-path-sand",
    "border-bark-light/40",
    "font-serif",
    "whitespace-nowrap",
  ])("the scan allows %s", (sample) => {
    for (const [, pattern] of droppedDefaults) {
      expect(sample).not.toMatch(pattern);
    }
  });

  it("source files use none of them", () => {
    expect(scanned.length).toBeGreaterThan(0);
    for (const file of scanned) {
      const source = readFileSync(file, "utf8");
      for (const [name, pattern] of droppedDefaults) {
        const match = pattern.exec(source);
        expect(
          match?.[0],
          `${path.relative(webDir, file)} uses a ${name}`,
        ).toBeUndefined();
      }
    }
  });
});

// Story 2.3 (AR7): lib/progress is the only code that touches browser storage.
describe("browser storage is only used in lib/progress", () => {
  const storageApi = /\b(?:localStorage|sessionStorage|indexedDB)\b/;
  const progressDir = path.join(webDir, "lib", "progress") + path.sep;

  it.each(["window.localStorage", "sessionStorage.setItem", "indexedDB.open"])(
    "the scan catches %s",
    (sample) => {
      expect(sample).toMatch(storageApi);
    },
  );

  it("lib/progress uses it, and no other source file does", () => {
    const users = scanned
      .filter((file) => storageApi.test(readFileSync(file, "utf8")))
      .map((file) => path.relative(webDir, file));
    expect(users.length).toBeGreaterThan(0);
    expect(
      users.filter((file) => !path.join(webDir, file).startsWith(progressDir)),
    ).toEqual([]);
  });
});

describe("every screen has the app shell", () => {
  const screens = sourceFiles([path.join(webDir, "app")]).filter((file) =>
    /(?:^|[/\\])(?:page|not-found)\.tsx$/.test(file),
  );

  it("finds the start page and the not-found page", () => {
    const names = screens.map((file) => path.relative(webDir, file));
    expect(names).toEqual(
      expect.arrayContaining(["app/page.tsx", "app/not-found.tsx"]),
    );
  });

  it.each(screens.map((file) => [path.relative(webDir, file), file]))(
    "%s renders <AppShell",
    (_name, file) => {
      expect(readFileSync(file, "utf8")).toMatch(/<AppShell[\s>]/);
    },
  );
});
