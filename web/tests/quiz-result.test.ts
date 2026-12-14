import { afterEach, describe, expect, it } from "vitest";

import { knotRows, resultMemory } from "@/lib/quiz";

// Story 3.4 (FR-8): the Knot rows for a graded attempt, and the in-memory result.

const steps = [
  { id: "a", title: "Ett" },
  { id: "b", title: "To" },
  { id: "c", title: "Tre" },
];
const grade = {
  score: 17,
  total: 20,
  passed: false,
  missed: [
    { questionId: "q1", number: 9, stepIds: ["c", "a"] },
    { questionId: "q2", number: 4, stepIds: ["a"] },
    { questionId: "q3", number: 2, stepIds: ["gone"] },
  ],
};

describe("knotRows", () => {
  it("makes one row per missed question and step, by ring then question", () => {
    expect(knotRows(grade, steps)).toEqual([
      { ring: 1, stepId: "a", topic: "Ett", question: 4 },
      { ring: 1, stepId: "a", topic: "Ett", question: 9 },
      { ring: 3, stepId: "c", topic: "Tre", question: 9 },
    ]);
  });

  it("has no rows when nothing was missed", () => {
    expect(knotRows({ ...grade, missed: [] }, steps)).toEqual([]);
  });
});

describe("resultMemory", () => {
  afterEach(() => resultMemory.forget());

  it("keeps the result and the reread marker, then forgets them", () => {
    resultMemory.remember(grade);
    expect(resultMemory.getSnapshot()?.rereadStepId).toBeNull();
    resultMemory.startReread("a");
    expect(resultMemory.getSnapshot()?.rereadStepId).toBe("a");
    resultMemory.endReread();
    expect(resultMemory.getSnapshot()?.rereadStepId).toBeNull();
    resultMemory.forget();
    expect(resultMemory.getSnapshot()).toBeNull();
  });

  it("tells subscribers about each change", () => {
    let calls = 0;
    const off = resultMemory.subscribe(() => calls++);
    resultMemory.remember(grade);
    resultMemory.forget();
    off();
    resultMemory.remember(grade);
    resultMemory.forget();
    expect(calls).toBe(2);
  });
});
