import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { loadCourse, loadQuestionBank, loadSources } from "@/lib/content";

// Story 6.1 (NFR16, SM-3): every Course Step and every Question Bank item
// names at least one source, and each name is a real entry in sources.json.
// Read straight from content/ (the single source), not web/.content/.

const contentDir = path.join(process.cwd(), "..", "content");

describe("SM-3: 100 % of Course Steps and Question Bank items have a Source Reference", () => {
  const known = new Set(loadSources(contentDir).map((s) => s.id));
  const steps = loadCourse(contentDir);
  const questions = loadQuestionBank(contentDir).questions;

  it("there is content to check", () => {
    expect(steps.length).toBeGreaterThan(0);
    expect(questions.length).toBeGreaterThan(0);
  });

  it("every Course Step has at least one known source", () => {
    const bad = steps.filter(
      (s) =>
        s.sourceIds.length === 0 || s.sourceIds.some((id) => !known.has(id)),
    );
    expect(bad.map((s) => s.id)).toEqual([]);
  });

  it("every Question Bank item has at least one known source", () => {
    const bad = questions.filter(
      (q) =>
        q.sourceIds.length === 0 || q.sourceIds.some((id) => !known.has(id)),
    );
    expect(bad.map((q) => q.id)).toEqual([]);
  });

  it("every question points to Course Steps that exist", () => {
    const ids = new Set(steps.map((s) => s.id));
    const bad = questions.filter((q) => q.stepIds.some((id) => !ids.has(id)));
    expect(bad.map((q) => q.id)).toEqual([]);
  });
});

describe("no screen text says the user is ready, cleared or safe (UX rule 5)", () => {
  const phrases = JSON.parse(
    readFileSync(
      path.join(contentDir, "safety", "forbidden-phrases.json"),
      "utf-8",
    ),
  ) as string[];
  // The pass screen says what a pass is not, so its negations are allowed.
  const negated = /(ikke|aldri|ingen)\s+(?:\S+\s+){0,3}$/i;

  function offenders(label: string, text: string): string[] {
    const lower = text.toLowerCase();
    const hits: string[] = [];
    for (const phrase of phrases) {
      let at = lower.indexOf(phrase);
      while (at !== -1) {
        // A «ikke» in an earlier sentence does not negate this one.
        const before = lower
          .slice(Math.max(0, at - 40), at)
          .split(/[.!?\n]/)
          .pop()!;
        if (!negated.test(before)) hits.push(`${label}: «${phrase}»`);
        at = lower.indexOf(phrase, at + 1);
      }
    }
    return hits;
  }

  it("course text, key values and quiz text never claim readiness", () => {
    const hits: string[] = [];
    for (const s of loadCourse(contentDir)) {
      hits.push(
        ...offenders(
          s.id,
          [
            s.title,
            s.illustrationAlt,
            s.body,
            ...s.keyValues.map((k) => `${k.value} ${k.caption}`),
          ].join("\n"),
        ),
      );
    }
    for (const q of loadQuestionBank(contentDir).questions) {
      hits.push(
        ...offenders(
          q.id,
          [q.stem, q.explanation, ...q.options.map((o) => o.text)].join(" "),
        ),
      );
    }
    expect(hits).toEqual([]);
  });
});
