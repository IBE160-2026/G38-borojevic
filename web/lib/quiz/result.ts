import type { Grade } from "./grade";

// Story 3.4 (FR-8): the result of the last attempt, kept in memory only so a
// reread from a Knot row can return to it. Never stored: a reload drops it.

export type AttemptResult = {
  grade: Grade;
  /** The step id being reread from a Knot row, or null. */
  rereadStepId: string | null;
};

let current: AttemptResult | null = null;
const listeners = new Set<() => void>();

function set(next: AttemptResult | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export const resultMemory = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: (): AttemptResult | null => current,
  getServerSnapshot: (): AttemptResult | null => null,
  remember(grade: Grade) {
    set({ grade, rereadStepId: null });
  },
  /** A Knot row was opened: the step is being reread from the result. */
  startReread(stepId: string) {
    if (current) set({ ...current, rereadStepId: stepId });
  },
  endReread() {
    if (current) set({ ...current, rereadStepId: null });
  },
  forget() {
    set(null);
  },
};

export type KnotRow = {
  /** 1-based ring number. */
  ring: number;
  stepId: string;
  topic: string;
  /** 1-based question number in the attempt. */
  question: number;
};

/**
 * One row per missed question and step it covers, by ring and then question.
 * A step id that is not in `steps` is left out.
 */
export function knotRows(
  grade: Grade,
  steps: readonly { id: string; title: string }[],
): KnotRow[] {
  const rows: KnotRow[] = [];
  for (const missed of grade.missed) {
    for (const stepId of new Set(missed.stepIds)) {
      const index = steps.findIndex((step) => step.id === stepId);
      if (index === -1) continue;
      rows.push({
        ring: index + 1,
        stepId,
        topic: steps[index].title,
        question: missed.number,
      });
    }
  }
  return rows.sort((a, b) => a.ring - b.ring || a.question - b.question);
}
