// Story 2.3 (FR-3, AR7): the progress value and every selector that derives a
// step state or an unlock from it. Pages and features never compute these.

/** The one browser-storage key. Bump the suffix with PROGRESS_VERSION. */
export const STORAGE_KEY = "felleklar:v1";
export const PROGRESS_VERSION = 1;

/** Keyed by step id, never by ring number, so new steps keep old progress. */
export type Progress = {
  version: typeof PROGRESS_VERSION;
  completedStepIds: string[];
  quizPassedAt: string | null;
  lastAttemptQuestionIds: string[];
};

export type StepStatus = "done" | "current" | "locked";

/** Read-only by convention: every change builds a new object. */
export const emptyProgress: Progress = {
  version: PROGRESS_VERSION,
  completedStepIds: [],
  quizPassedAt: null,
  lastAttemptQuestionIds: [],
};

/**
 * The stored string as progress. A missing key, corrupt JSON, a wrong shape
 * or another version all read as the empty value. Never throws.
 */
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return emptyProgress;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyProgress;
  }
  return toProgress(data) ?? emptyProgress;
}

// Checked by hand, not with zod: this file is in every page's client bundle
// (the nav links read progress), and zod added 37 kB gzip of JavaScript to
// every page. Same rules as the zod object it replaces: every field must be
// there with the right type, and unknown fields are dropped.
function toProgress(data: unknown): Progress | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return null;
  }
  const value = data as Record<string, unknown>;
  const { completedStepIds, quizPassedAt, lastAttemptQuestionIds } = value;
  if (
    value.version !== PROGRESS_VERSION ||
    !isStringArray(completedStepIds) ||
    !(quizPassedAt === null || typeof quizPassedAt === "string") ||
    !isStringArray(lastAttemptQuestionIds)
  ) {
    return null;
  }
  return {
    version: PROGRESS_VERSION,
    completedStepIds: [...completedStepIds],
    quizPassedAt,
    lastAttemptQuestionIds: [...lastAttemptQuestionIds],
  };
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Progress with `stepId` done. Returns the same object when it is already
 * done, so completing a done step changes nothing. Other fields and unknown
 * ids (removed steps) are kept as read.
 */
export function withStepCompleted(
  progress: Progress,
  stepId: string,
): Progress {
  if (progress.completedStepIds.includes(stepId)) return progress;
  return {
    ...progress,
    completedStepIds: [...progress.completedStepIds, stepId],
  };
}

/**
 * Progress after a graded attempt (Story 3.3): the attempt's question ids are
 * kept for the next selection, and a pass sets `quizPassedAt` when it was
 * null. A later fail never clears it.
 */
export function withAttemptRecorded(
  progress: Progress,
  questionIds: readonly string[],
  passed: boolean,
  now: string,
): Progress {
  return {
    ...progress,
    lastAttemptQuestionIds: [...questionIds],
    quizPassedAt: progress.quizPassedAt ?? (passed ? now : null),
  };
}

/**
 * `ids` are the course step ids in `order`. A step is locked while any earlier
 * step is not done (order wins over what is stored), else done or current.
 * An id that is not in the course is locked.
 */
export function stepStatus(
  progress: Progress,
  ids: readonly string[],
  id: string,
): StepStatus {
  const index = ids.indexOf(id);
  if (index === -1) return "locked";
  const done = (stepId: string) => progress.completedStepIds.includes(stepId);
  if (!ids.slice(0, index).every(done)) return "locked";
  return done(id) ? "done" : "current";
}

/** The first step that is not done, or null when the course is complete. */
export function currentStepId(
  progress: Progress,
  ids: readonly string[],
): string | null {
  return ids.find((id) => !progress.completedStepIds.includes(id)) ?? null;
}

/** A Stump ring: filled, the one to take next (ochre), or not yet open. */
export type RingState = "done" | "current" | "open";

/**
 * One state per course step, ring 1 first (Story 2.4). A ring is done or
 * current exactly when `stepStatus` says so; a locked step is an open ring.
 * Done rings are therefore always the first rings, in order.
 */
export function ringStates(
  progress: Progress,
  ids: readonly string[],
): RingState[] {
  return ids.map((id) => {
    const status = stepStatus(progress, ids, id);
    return status === "locked" ? "open" : status;
  });
}

/** How many rings are filled: "N" in "N av M ringer er fylt". */
export function filledRingCount(
  progress: Progress,
  ids: readonly string[],
): number {
  return ringStates(progress, ids).filter((state) => state === "done").length;
}

/** Every current course step is done. A new step relocks the Quiz. */
export function quizUnlocked(
  progress: Progress,
  ids: readonly string[],
): boolean {
  return ids.every((id) => progress.completedStepIds.includes(id));
}

/** The Field Helper opens once the Quiz is passed. */
export function fieldHelperUnlocked(progress: Progress): boolean {
  return progress.quizPassedAt !== null;
}
