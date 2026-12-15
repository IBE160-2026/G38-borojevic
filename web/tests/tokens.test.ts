import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { sourceFiles, webDir } from "./source-files";

// Story 1.3 (UX-DR1, AR24): every DESIGN.md token exists as a Tailwind @theme
// token in globals.css with the same value.

const designPath = path.join(webDir, "..", "docs", "ux", "DESIGN.md");
const cssPath = path.join(webDir, "app", "globals.css");

const css = readFileSync(cssPath, "utf8");
const design = readFileSync(designPath, "utf8");

type Tree = { [key: string]: string | Tree };

/** Tiny indentation parser for the DESIGN.md frontmatter maps we need. */
function parseFrontmatter(markdown: string): Tree {
  const match = /^---\n([\s\S]*?)\n---/.exec(markdown);
  if (!match) throw new Error("DESIGN.md has no frontmatter");
  const root: Tree = {};
  const stack: { indent: number; node: Tree }[] = [{ indent: -1, node: root }];
  for (const raw of match[1].split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("- ")) continue;
    const line = /^(\s*)('?[^':]+'?):\s*(.*)$/.exec(raw);
    if (!line) continue;
    const indent = line[1].length;
    const key = line[2].replace(/^'|'$/g, "");
    const value = line[3].trim();
    while (stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].node;
    if (value === "") {
      const child: Tree = {};
      parent[key] = child;
      stack.push({ indent, node: child });
    } else {
      parent[key] = value.replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  return root;
}

/** All `--name: value;` declarations inside the @theme block. */
function parseTheme(source: string): Map<string, string> {
  const block = /@theme\s*\{([\s\S]*?)\n\}/.exec(source);
  if (!block) throw new Error("globals.css has no @theme block");
  const tokens = new Map<string, string>();
  const body = block[1].replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of body.matchAll(/(--[\w-]+(?:-\*)?)\s*:\s*([^;]+);/g)) {
    tokens.set(m[1], m[2].trim());
  }
  return tokens;
}

const frontmatter = parseFrontmatter(design);
const theme = parseTheme(css);

function group(name: string): Record<string, Tree | string> {
  const node = frontmatter[name];
  if (!node || typeof node === "string") throw new Error(`missing ${name}`);
  return node;
}

function token(name: string): string {
  const value = theme.get(name);
  if (value === undefined) throw new Error(`globals.css has no ${name}`);
  return value;
}

const px = (value: string) => {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(value);
  if (!m) throw new Error(`not a px value: ${value}`);
  return Number(m[1]);
};

const remToPx = (value: string) => {
  const m = /^(\d+(?:\.\d+)?)rem$/.exec(value);
  if (!m) throw new Error(`not a rem value: ${value}`);
  return Number(m[1]) * 16;
};

const normalizeStack = (stack: string) => stack.replace(/'/g, '"').trim();

describe("DESIGN.md tokens in globals.css", () => {
  it("has all 19 colors with the same hex value", () => {
    const colors = group("colors");
    expect(Object.keys(colors)).toHaveLength(19);
    for (const [key, hex] of Object.entries(colors)) {
      expect(token(`--color-${key}`).toLowerCase(), key).toBe(
        String(hex).toLowerCase(),
      );
    }
  });

  it("drops the default Tailwind palette", () => {
    expect(theme.get("--color-*")).toBe("initial");
    const colorKeys = [...theme.keys()].filter(
      (k) => k.startsWith("--color-") && k !== "--color-*",
    );
    expect(colorKeys).toHaveLength(19);
  });

  it("has the type ramp in rem, equal to the DESIGN px at a 16 px root", () => {
    const typography = group("typography");
    expect(Object.keys(typography)).toEqual([
      "display",
      "heading-1",
      "heading-2",
      "number",
      "title",
      "body",
      "label",
      "meta",
      "alarm",
      "hand",
    ]);
    for (const [key, spec] of Object.entries(typography)) {
      if (typeof spec === "string") throw new Error(key);
      expect(remToPx(token(`--text-${key}`)), key).toBe(
        px(String(spec.fontSize)),
      );
      expect(token(`--text-${key}--font-weight`), key).toBe(
        String(spec.fontWeight),
      );
      if (spec.lineHeight !== undefined) {
        expect(token(`--text-${key}--line-height`), key).toBe(
          String(spec.lineHeight),
        );
      }
      if (spec.letterSpacing !== undefined) {
        expect(token(`--text-${key}--letter-spacing`), key).toBe(
          String(spec.letterSpacing),
        );
      }
    }
  });

  it("uses only the three system font stacks", () => {
    const typography = group("typography") as Record<string, Tree>;
    expect(normalizeStack(token("--font-serif"))).toBe(
      normalizeStack(String(typography.display.fontFamily)),
    );
    expect(normalizeStack(token("--font-sans"))).toBe(
      normalizeStack(String(typography.body.fontFamily)),
    );
    expect(normalizeStack(token("--font-hand"))).toBe(
      normalizeStack(String(typography.hand.fontFamily)),
    );
    const fontKeys = [...theme.keys()].filter(
      (k) => k.startsWith("--font-") && k !== "--font-*",
    );
    expect(fontKeys.sort()).toEqual([
      "--font-hand",
      "--font-sans",
      "--font-serif",
    ]);
  });

  it("has every radius", () => {
    for (const [key, value] of Object.entries(group("rounded"))) {
      expect(token(`--radius-${key}`), key).toBe(String(value));
    }
  });

  it("has every spacing step and named width", () => {
    const base = px(token("--spacing"));
    for (const [key, value] of Object.entries(group("spacing"))) {
      const explicit = theme.get(`--spacing-${key}`);
      const actual = explicit
        ? px(explicit)
        : /^\d+$/.test(key)
          ? base * Number(key)
          : NaN;
      expect(actual, `spacing.${key}`).toBe(px(String(value)));
    }
    expect(token("--container-reading")).toBe("var(--spacing-reading-width)");
    expect(token("--container-page")).toBe("var(--spacing-page-max)");
    expect(token("--breakpoint-lg")).toBe("1024px");
  });
});

// WCAG 2.x relative luminance and contrast ratio.
function luminance(hex: string): number {
  const channels = hex
    .replace("#", "")
    .match(/../g)!
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("contrast pairs (WCAG AA, 4.5:1)", () => {
  it.each([
    ["ink", "ground"],
    ["ink", "surface"],
    ["ink-secondary", "ground"],
    ["on-moss", "moss"],
    ["moss-deep", "ground"],
    ["moss-deep", "surface"],
    ["path-sand", "ink"],
    ["ink", "meadow"],
    ["ink", "meadow-deep"],
    ["ink", "path-sand"],
    ["signal-text", "signal-tint"],
    ["on-moss", "signal"],
    ["on-stop", "stop"],
    // Story 6.1: pairs for surfaces S0 to S12 that were not listed above.
    ["ink", "ochre"],
    ["ink", "signal-tint"],
    ["ink-secondary", "surface"],
    ["ink-secondary", "meadow"],
    ["ink-secondary", "path-sand"],
    ["moss-deep", "meadow"],
    ["moss-deep", "path-sand"],
    ["on-moss", "moss-deep"],
    ["on-moss", "bark"],
    ["signal-text", "surface"],
    ["signal-text", "ground"],
  ])("%s on %s", (fg, bg) => {
    const ratio = contrast(token(`--color-${fg}`), token(`--color-${bg}`));
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

describe("no web fonts, no dark mode", () => {
  it("globals.css loads no font and has no dark media query", () => {
    expect(css).not.toMatch(/@font-face/);
    expect(css).not.toMatch(/url\(/);
    expect(css).not.toMatch(/prefers-color-scheme\s*:\s*dark/);
    expect(css).toMatch(/color-scheme:\s*light/);
    const imports = [...css.matchAll(/@import\s+([^;]+);/g)].map((m) => m[1]);
    expect(imports).toEqual(['"tailwindcss"']);
  });

  it("app, components, lib and features use no dark: styles and no next/font", () => {
    const files = sourceFiles();
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/\bdark:/);
      expect(source, file).not.toMatch(/next\/font/);
    }
  });
});
