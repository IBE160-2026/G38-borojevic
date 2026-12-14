import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { questionBankSchema, type Question } from "@/lib/content/schemas";
import {
  createProgressStore,
  emptyProgress,
  withAttemptRecorded,
} from "@/lib/progress";
import {
  gradeAttempt,
  isCorrect,
  KEPT_COUNT,
  OVERLAP_TOLERANCE,
  PASS_MARK,
  QUESTION_COUNT,
  selectAttempt,
} from "@/lib/quiz";

// Story 3.3 (FR-5, FR-6, FR-7, AR10): selection, grading and the store write.

const bank = questionBankSchema.parse(
  JSON.parse(
    readFileSync(
      fileURLToPath(
        new URL("../../content/quiz/question-bank.json", import.meta.url),
      ),
      "utf-8",
    ),
  ),
).questions;

const ids = (questions: Question[]) => questions.map((q) => q.id);
const overlap = (a: Question[], b: Question[]) =>
  ids(a).filter((id) => ids(b).includes(id)).length;

describe("selectAttempt", () => {
  it("returns exactly 20 different questions from the bank", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const attempt = selectAttempt(bank, [], seed);
      expect(attempt).toHaveLength(QUESTION_COUNT);
      expect(new Set(ids(attempt)).size).toBe(QUESTION_COUNT);
      for (const q of attempt) expect(ids(bank)).toContain(q.id);
    }
  });

  it("always holds at least two types", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const types = new Set(selectAttempt(bank, [], seed).map((q) => q.type));
      expect(types.size).toBeGreaterThanOrEqual(2);
    }
  });

  it("takes about half from the previous attempt and the rest from new ones", () => {
    let last = selectAttempt(bank, [], 7);
    for (let seed = 1; seed <= 40; seed++) {
      const next = selectAttempt(bank, ids(last), seed);
      expect(next).toHaveLength(QUESTION_COUNT);
      expect(Math.abs(overlap(last, next) - KEPT_COUNT)).toBeLessThanOrEqual(
        OVERLAP_TOLERANCE,
      );
      last = next;
    }
  });

  it("gives the same attempt for the same seed, another for another", () => {
    const previous = ids(bank.slice(0, 20));
    const a = selectAttempt(bank, previous, 42);
    expect(selectAttempt(bank, previous, 42)).toEqual(a);
    expect(ids(selectAttempt(bank, previous, 43))).not.toEqual(ids(a));
  });

  it("ignores previous ids that are not in the bank", () => {
    expect(selectAttempt(bank, ["q-gone-001"], 3)).toHaveLength(QUESTION_COUNT);
  });

  it("shows order items shuffled, never already correct", () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const q of selectAttempt(bank, [], seed)) {
        if (q.type !== "order") continue;
        expect(q.options.map((o) => o.id)).not.toEqual(q.correct);
        expect([...q.options.map((o) => o.id)].sort()).toEqual(
          [...q.correct].sort(),
        );
      }
    }
  });

  it("throws when the bank is too small", () => {
    expect(() => selectAttempt(bank.slice(0, 19), [], 1)).toThrow();
  });
});

describe("grading", () => {
  const attempt = selectAttempt(bank, [], 5);
  const correct = attempt.map((q) => q.correct);
  const wrong = (q: Question) =>
    q.type === "multiple-choice"
      ? (q.options.find((o) => o.id !== q.correct)?.id as string)
      : [...q.correct].reverse();

  it("passes at 20 and 19, fails at 18", () => {
    expect(PASS_MARK).toBe(19);
    for (const [misses, passed] of [
      [0, true],
      [1, true],
      [2, false],
    ] as const) {
      const answers = attempt.map((q, i) =>
        i < misses ? wrong(q) : correct[i],
      );
      const grade = gradeAttempt(attempt, answers);
      expect(grade.score).toBe(20 - misses);
      expect(grade.passed).toBe(passed);
      expect(grade.missed).toHaveLength(misses);
    }
  });

  it("returns the missed ids with their step ids and place", () => {
    const answers = attempt.map((q, i) => (i === 4 ? wrong(q) : correct[i]));
    const { missed } = gradeAttempt(attempt, answers);
    expect(missed).toEqual([
      { questionId: attempt[4].id, number: 5, stepIds: attempt[4].stepIds },
    ]);
  });

  it("counts a missing answer as wrong", () => {
    expect(gradeAttempt(attempt, []).score).toBe(0);
  });

  it("needs the whole order for an order question", () => {
    const order = bank.find((q) => q.type === "order") as Question;
    expect(isCorrect(order, order.correct)).toBe(true);
    expect(isCorrect(order, [...(order.correct as string[])].reverse())).toBe(
      false,
    );
    expect(isCorrect(order, "a")).toBe(false);
  });
});

describe("recording an attempt", () => {
  const now = "2026-12-15T10:00:00.000Z";

  it("stores the question ids, and a pass the first time only", () => {
    const failed = withAttemptRecorded(emptyProgress, ["a", "b"], false, now);
    expect(failed.lastAttemptQuestionIds).toEqual(["a", "b"]);
    expect(failed.quizPassedAt).toBeNull();
    const passed = withAttemptRecorded(failed, ["c"], true, now);
    expect(passed.quizPassedAt).toBe(now);
    const later = withAttemptRecorded(passed, ["d"], false, "2027-01-01");
    expect(later.quizPassedAt).toBe(now);
    const again = withAttemptRecorded(later, ["e"], true, "2027-02-02");
    expect(again.quizPassedAt).toBe(now);
  });

  it("writes through the store", () => {
    const store = createProgressStore(null);
    store.recordAttempt(["x", "y"], true, new Date(now));
    expect(store.getSnapshot().lastAttemptQuestionIds).toEqual(["x", "y"]);
    expect(store.getSnapshot().quizPassedAt).toBe(now);
  });
});
