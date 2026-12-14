import type { Question } from "@/lib/content/schemas";

// Story 3.3 (FR-7): grading. 19 of 20 passes, 18 fails.

/** The least number of right answers that passes. */
export const PASS_MARK = 19;

/** An answer: the chosen option id, or the item ids in the order given. */
export type Answer = string | string[];

/** Whether `answer` is the question's correct answer. */
export function isCorrect(question: Question, answer: Answer): boolean {
  if (question.type === "multiple-choice") return answer === question.correct;
  return (
    Array.isArray(answer) &&
    answer.length === question.correct.length &&
    answer.every((id, i) => id === question.correct[i])
  );
}

export type MissedQuestion = {
  questionId: string;
  /** 1-based place in the attempt ("Spørsmål 5"). */
  number: number;
  stepIds: string[];
};

export type Grade = {
  /** Right answers. */
  score: number;
  total: number;
  passed: boolean;
  missed: MissedQuestion[];
};

/**
 * Grades an attempt. `answers[i]` answers `questions[i]`; a missing answer
 * counts as wrong.
 */
export function gradeAttempt(
  questions: readonly Question[],
  answers: readonly (Answer | undefined)[],
): Grade {
  const missed: MissedQuestion[] = [];
  questions.forEach((question, i) => {
    const answer = answers[i];
    if (answer === undefined || !isCorrect(question, answer)) {
      missed.push({
        questionId: question.id,
        number: i + 1,
        stepIds: question.stepIds,
      });
    }
  });
  const score = questions.length - missed.length;
  return { score, total: questions.length, passed: score >= PASS_MARK, missed };
}
