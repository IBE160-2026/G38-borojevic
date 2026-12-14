import type { Question } from "@/lib/content/schemas";

// Story 3.3 (FR-5, FR-6, AR10): which 20 questions an attempt holds. Pure and
// seedable: the same bank, previous attempt and seed always give the same
// attempt. No AI and no network.

/** Every attempt has exactly this many questions. */
export const QUESTION_COUNT = 20;
/** About half of an attempt repeats the previous attempt's questions. */
export const KEPT_COUNT = QUESTION_COUNT / 2;
/** How far the overlap with the previous attempt may stray from KEPT_COUNT. */
export const OVERLAP_TOLERANCE = 2;

/** A seeded random number generator (mulberry32): numbers in [0, 1). */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy (Fisher-Yates). */
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * An order question shows its items shuffled, never already in the correct
 * sequence. Other questions are returned as they are.
 */
function withShuffledItems(question: Question, random: () => number): Question {
  if (question.type !== "order") return question;
  let options = shuffled(question.options, random);
  if (options.every((option, i) => option.id === question.correct[i])) {
    options = [...options.slice(1), options[0]];
  }
  return { ...question, options };
}

/**
 * Swap one question so a type the bank has is not missing from the attempt:
 * a type with more than one question in the attempt gives one up.
 */
function ensureEveryType(
  chosen: Question[],
  bank: readonly Question[],
  random: () => number,
): Question[] {
  const result = [...chosen];
  for (const type of new Set(bank.map((q) => q.type))) {
    if (result.some((q) => q.type === type)) continue;
    const taken = new Set(result.map((q) => q.id));
    const candidates = bank.filter((q) => q.type === type && !taken.has(q.id));
    if (candidates.length === 0) continue;
    const pick = candidates[Math.floor(random() * candidates.length)];
    const counts = new Map<string, number>();
    for (const q of result) counts.set(q.type, (counts.get(q.type) ?? 0) + 1);
    const victims = result
      .map((q, i) => ({ q, i }))
      .filter(({ q }) => (counts.get(q.type) ?? 0) > 1);
    if (victims.length === 0) continue;
    result[victims[Math.floor(random() * victims.length)].i] = pick;
  }
  return result;
}

/**
 * The 20 questions of one attempt, in the order they are asked.
 *
 * About half (KEPT_COUNT) come from `lastAttemptQuestionIds`, the rest from
 * questions not in it; when the new pool is too small, more old ones fill in.
 * Every type the bank has is present. Throws when the bank has fewer than 20
 * questions. Order questions come with their items already shuffled.
 */
export function selectAttempt(
  questions: readonly Question[],
  lastAttemptQuestionIds: readonly string[],
  seed: number,
): Question[] {
  if (questions.length < QUESTION_COUNT) {
    throw new Error(
      `Spørsmålsbanken har ${questions.length} spørsmål, men et forsøk trenger ${QUESTION_COUNT}.`,
    );
  }
  const random = seededRandom(seed);
  const last = new Set(lastAttemptQuestionIds);
  const previous = shuffled(
    questions.filter((q) => last.has(q.id)),
    random,
  );
  const fresh = shuffled(
    questions.filter((q) => !last.has(q.id)),
    random,
  );

  const keptCount = Math.min(
    previous.length,
    Math.max(KEPT_COUNT, QUESTION_COUNT - fresh.length),
  );
  const chosen = [
    ...previous.slice(0, keptCount),
    ...fresh.slice(0, QUESTION_COUNT - keptCount),
  ];

  return shuffled(ensureEveryType(chosen, questions, random), random).map((q) =>
    withShuffledItems(q, random),
  );
}
