import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  ContentError,
  groupSources,
  loadAbout,
  loadSources,
  sourceAnchor,
  sourceYear,
  type Source,
} from "@/lib/content";

import { webDir } from "./source-files";

// Story 1.4 (AR8): content/ parses with zod, and a broken file stops the
// build with a message that names the file and the field.

const repoContent = path.resolve(webDir, "../content");
const realSources = JSON.parse(
  readFileSync(path.join(repoContent, "sources.json"), "utf-8"),
) as Source[];

describe("the real content", () => {
  it("parses every source in sources.json", () => {
    expect(realSources.length).toBeGreaterThan(0);
    expect(loadSources(repoContent)).toHaveLength(realSources.length);
  });

  it("parses at least one about paragraph", () => {
    const about = loadAbout(repoContent);
    expect(about.length).toBeGreaterThanOrEqual(1);
    for (const paragraph of about) expect(paragraph).not.toMatch(/\n/);
  });
});

describe("broken fixtures", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), "felleklar-content-"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  function writeSources(sources: unknown) {
    writeFileSync(path.join(dir, "sources.json"), JSON.stringify(sources));
  }

  function withFirst(update: Record<string, unknown>) {
    return [{ ...realSources[0], ...update }, ...realSources.slice(1)];
  }

  it("a missing field names the file and the field", () => {
    const [first, ...rest] = realSources;
    const withoutPublisher: Partial<Source> = { ...first };
    delete withoutPublisher.publisher;
    writeSources([withoutPublisher, ...rest]);
    expect(() => loadSources(dir)).toThrow(ContentError);
    expect(() => loadSources(dir)).toThrow(
      'Innholdsfeil i content/sources.json, felt "0.publisher"',
    );
  });

  it.each([
    ["url", "ikke en adresse"],
    ["url", "ftp://example.no/fil"],
    ["date", "22.09.2020"],
    ["date", "2020-09"],
    ["title", ""],
  ])("a bad %s (%s) names the field", (field, value) => {
    writeSources(withFirst({ [field]: value }));
    expect(() => loadSources(dir)).toThrow(
      `Innholdsfeil i content/sources.json, felt "0.${field}"`,
    );
  });

  it("an extra field is rejected", () => {
    writeSources(withFirst({ note: "x" }));
    expect(() => loadSources(dir)).toThrow(/content\/sources\.json, felt "0"/);
  });

  it("bad JSON names the file", () => {
    writeFileSync(path.join(dir, "sources.json"), "[{");
    expect(() => loadSources(dir)).toThrow(
      /^Innholdsfeil i content\/sources\.json, felt "\(rot\)": ugyldig JSON/,
    );
  });

  it("a missing file names the file", () => {
    expect(() => loadSources(dir)).toThrow(/content\/sources\.json/);
  });

  it.each([
    ["a heading", "## Om innholdet"],
    ["a list line", "- en liste"],
    ["a numbered list line", "1. en liste"],
    ["a quote", "> et sitat"],
  ])("about.md with %s names the paragraph", (_kind, line) => {
    writeFileSync(
      path.join(dir, "about.md"),
      `Første avsnitt.\n\n${line}\nmer tekst.\n`,
    );
    expect(() => loadAbout(dir)).toThrow(
      'Innholdsfeil i content/about.md, felt "avsnitt 2"',
    );
  });

  it("an empty about.md is rejected", () => {
    writeFileSync(path.join(dir, "about.md"), "\n\n");
    expect(() => loadAbout(dir)).toThrow(/content\/about\.md/);
  });

  it("about.md joins line breaks inside a paragraph", () => {
    writeFileSync(path.join(dir, "about.md"), "En\nlinje.\n\nTo.\n");
    expect(loadAbout(dir)).toEqual(["En linje.", "To."]);
  });
});

describe("helpers", () => {
  const source = (id: string, group: string): Source => ({
    id,
    group,
    title: id,
    publisher: "p",
    date: null,
    url: "https://example.no/",
  });

  it("groups sources by heading in first-seen order", () => {
    const groups = groupSources([
      source("A", "Fag"),
      source("B", "Regler"),
      source("C", "Fag"),
    ]);
    expect(groups.map((g) => g.heading)).toEqual(["Fag", "Regler"]);
    expect(groups[0].sources.map((s) => s.id)).toEqual(["A", "C"]);
  });

  it("groups the real content by its headings in first-seen order", () => {
    expect(
      groupSources(loadSources(repoContent)).map((g) => g.heading),
    ).toEqual([...new Set(realSources.map((s) => s.group))]);
  });

  it.each([
    ["2020-09-22", "2020"],
    ["2017", "2017"],
    [null, "uten dato"],
  ])("sourceYear(%s) is %s", (date, year) => {
    expect(sourceYear({ date })).toBe(year);
  });

  it("sourceAnchor gives kilde-<id>", () => {
    expect(sourceAnchor("HQ-START")).toBe("kilde-HQ-START");
  });
});
