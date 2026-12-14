import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  ContentError,
  groupSources,
  loadAbout,
  loadCourse,
  loadCourseStep,
  loadQuestionBank,
  loadSources,
  sourceAnchor,
  sourceYear,
  type Source,
} from "@/lib/content";

import { questionBankSchema } from "@/lib/content/schemas";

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

describe("the question bank (Story 3.1)", () => {
  it("parses the real bank with both question types", () => {
    const bank = loadQuestionBank(repoContent);
    expect(bank.questions.length).toBeGreaterThanOrEqual(40);
    expect(bank.questions.length).toBeLessThanOrEqual(60);
    const types = new Set(bank.questions.map((question) => question.type));
    expect(types).toEqual(new Set(["multiple-choice", "order"]));
  });

  it("gives every course step at least two questions", () => {
    const bank = loadQuestionBank(repoContent);
    for (const step of loadCourse(repoContent)) {
      const count = bank.questions.filter((question) =>
        question.stepIds.includes(step.id),
      ).length;
      expect(count, step.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("stops on a bad question and names the file and the field", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "bank-"));
    try {
      mkdirSync(path.join(dir, "quiz"));
      const bad = {
        version: 1,
        questions: [
          {
            id: "Q1",
            type: "multiple-choice",
            stem: "?",
            options: [
              { id: "a", text: "x" },
              { id: "b", text: "y" },
            ],
            correct: "a",
            explanation: "e",
            sourceIds: ["SK"],
            stepIds: ["step-verneutstyr"],
          },
        ],
      };
      writeFileSync(
        path.join(dir, "quiz/question-bank.json"),
        JSON.stringify(bad),
      );
      expect(() => loadQuestionBank(dir)).toThrow(ContentError);
      expect(() => loadQuestionBank(dir)).toThrow("quiz/question-bank.json");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("question bank rules in the web schema (Story 3.1)", () => {
  const question = {
    id: "q-x-001",
    type: "multiple-choice",
    stem: "Spørsmål?",
    options: [
      { id: "a", text: "x" },
      { id: "b", text: "y" },
    ],
    correct: "a",
    explanation: "Forklaring.",
    sourceIds: ["SK"],
    stepIds: ["step-verneutstyr"],
  };
  const parse = (questions: unknown[]) =>
    questionBankSchema.safeParse({ version: 1, questions });

  it("accepts a valid multiple-choice and order question", () => {
    const order = {
      ...question,
      id: "q-x-002",
      type: "order",
      correct: ["b", "a"],
    };
    expect(parse([question, order]).success).toBe(true);
  });

  it.each([
    ["correct is not an option id", { ...question, correct: "z" }],
    [
      "duplicate option ids",
      { ...question, options: [question.options[0], question.options[0]] },
    ],
    [
      "order is not a permutation",
      { ...question, type: "order", correct: ["a", "a"] },
    ],
    ["order is too short", { ...question, type: "order", correct: ["a"] }],
  ])("rejects: %s", (_name, bad) => {
    expect(parse([bad]).success).toBe(false);
  });

  it("rejects a duplicate question id", () => {
    expect(parse([question, question]).success).toBe(false);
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
    expect(() => loadSources(dir)).toThrow(
      /content\/sources\.json, felt "0\.note"/,
    );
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

// Story 2.2 (AR8, AR26): content/course/*.md is YAML frontmatter plus a
// Markdown body. A broken file stops the build naming the file and the field.

const courseFiles = readdirSync(path.join(repoContent, "course")).filter(
  (name) => name.endsWith(".md"),
);
const ring1 = readFileSync(
  path.join(repoContent, "course", "verneutstyr.md"),
  "utf-8",
);

describe("the real course", () => {
  it("loads every course file, sorted by order", () => {
    const course = loadCourse(repoContent);
    expect(course).toHaveLength(courseFiles.length);
    expect(course.map((step) => step.order)).toEqual(
      course.map((_, index) => index + 1),
    );
  });

  it("reads ring 1's frontmatter, slug and body", () => {
    const step = loadCourseStep("step-verneutstyr", repoContent);
    expect(step).not.toBeNull();
    expect(step!.slug).toBe("verneutstyr");
    expect(step!.title).toBe("Verneutstyr");
    expect(step!.illustration).toBe("images/verneutstyr.svg");
    expect(step!.sourceIds).toEqual(["SK", "FK", "STIHL"]);
    expect(step!.keyValues.map((kv) => kv.value)).toEqual(["CE", "Visir"]);
    expect(step!.body).toMatch(/^Når du bruker motorsag/);
    expect(step!.body).not.toContain("---");
    for (const { value } of step!.keyValues) {
      expect(step!.body.toLowerCase()).toContain(value.toLowerCase());
    }
  });

  it("gives null for an unknown id", () => {
    expect(loadCourseStep("step-nope", repoContent)).toBeNull();
  });
});

describe("broken course files", () => {
  let dir: string;
  const file = 'Innholdsfeil i content/course/verneutstyr.md, felt "';

  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), "felleklar-course-"));
    mkdirSync(path.join(dir, "course"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  function writeRing1(text: string) {
    writeFileSync(path.join(dir, "course", "verneutstyr.md"), text);
  }

  it("a missing frontmatter block names the file", () => {
    writeRing1("Bare tekst, ingen frontmatter.\n");
    expect(() => loadCourse(dir)).toThrow(ContentError);
    expect(() => loadCourse(dir)).toThrow(`${file}(frontmatter)"`);
  });

  it("bad YAML names the file", () => {
    writeRing1("---\nid: [step\n---\nTekst.\n");
    expect(() => loadCourse(dir)).toThrow(
      new RegExp(`^${file}\\(frontmatter\\)": ugyldig YAML`),
    );
  });

  it("an extra key is rejected", () => {
    writeRing1(ring1.replace("order: 1\n", "order: 1\nfoo: 1\n"));
    expect(() => loadCourse(dir)).toThrow(ContentError);
    expect(() => loadCourse(dir)).toThrow(`${file}foo"`);
  });

  it("a missing title names the field", () => {
    writeRing1(ring1.replace("title: Verneutstyr\n", ""));
    expect(() => loadCourse(dir)).toThrow(`${file}title"`);
  });

  it.each([0, 4])("%i key values names keyValues", (count) => {
    const values = Array.from(
      { length: count },
      (_, i) => `  - { value: "${i}", caption: "en bildetekst" }`,
    ).join("\n");
    const keyValues = count ? `keyValues:\n${values}\n` : "keyValues: []\n";
    writeRing1(ring1.replace(/keyValues:\n(?: {2}- .*\n)+/, keyValues));
    expect(() => loadCourse(dir)).toThrow(`${file}keyValues"`);
  });

  it("empty sourceIds names the field", () => {
    writeRing1(ring1.replace("sourceIds: [SK, FK, STIHL]", "sourceIds: []"));
    expect(() => loadCourse(dir)).toThrow(`${file}sourceIds"`);
  });

  it.each(["../x.svg", "x.svg", "images/../x.svg"])(
    "an illustration outside images/ (%s) names the field",
    (bad) => {
      writeRing1(
        ring1.replace(
          "illustration: images/verneutstyr.svg",
          `illustration: ${bad}`,
        ),
      );
      expect(() => loadCourse(dir)).toThrow(`${file}illustration"`);
    },
  );

  it("a blank alt text names the field", () => {
    writeRing1(ring1.replace(/illustrationAlt: ".*"/, 'illustrationAlt: "  "'));
    expect(() => loadCourse(dir)).toThrow(`${file}illustrationAlt"`);
  });

  it("a missing course folder names it", () => {
    rmSync(path.join(dir, "course"), { recursive: true });
    expect(() => loadCourse(dir)).toThrow(/content\/course/);
  });

  it("sorts by order, not by file name", () => {
    writeRing1(ring1);
    writeFileSync(
      path.join(dir, "course", "a-forst.md"),
      ring1
        .replace("id: step-verneutstyr", "id: step-a-forst")
        .replace("order: 1", "order: 2"),
    );
    expect(loadCourse(dir).map((step) => step.slug)).toEqual([
      "verneutstyr",
      "a-forst",
    ]);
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
