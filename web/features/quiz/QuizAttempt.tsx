"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/ui";
import type { Question, Source } from "@/lib/content/schemas";
import { gradeAttempt, isCorrect, type Answer, type Grade } from "@/lib/quiz";

import { QuestionView } from "./QuestionView";

type Props = {
  questions: Question[];
  /** Every source in the bank, by id. */
  sources: Source[];
  /** Called once, when question 20 is answered, with the grade. */
  onGraded: (questions: Question[], grade: Grade) => void;
  /** "Se resultatet" after question 20: the result screen takes over. */
  onDone: () => void;
  /** "‹ Avslutt" confirmed: the attempt is dropped. */
  onExit: () => void;
};

/**
 * One attempt (Story 3.3): the questions one at a time, nothing saved until
 * the last one is answered, nothing advancing by itself. Right and wrong
 * answers fill a row of segments, with a tick or cross and never colour alone.
 */
export function QuizAttempt({
  questions,
  sources,
  onGraded,
  onDone,
  onExit,
}: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [confirming, setConfirming] = useState(false);

  const total = questions.length;
  const question = questions[index];

  function onAnswer(answer: Answer) {
    // One answer per question, even on a fast double tap.
    if (answers.length > index) return;
    const all = [...answers, answer];
    setAnswers(all);
    if (all.length === total) {
      const result = gradeAttempt(questions, all);
      setGrade(result);
      onGraded(questions, result);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* After question 20 the attempt is graded and stored: nothing to drop. */}
        {grade === null ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex min-h-tap-min items-center text-label text-ink underline"
          >
            ‹ Avslutt
          </button>
        ) : (
          <span />
        )}
        <ol
          className="flex min-w-0 flex-1 flex-wrap justify-end gap-[3px]"
          aria-label="Fremdrift"
        >
          {questions.map((q, i) => {
            const answered = i < answers.length;
            const right = answered && isCorrect(q, answers[i]);
            return (
              <li
                key={q.id}
                className={`h-3 w-2 rounded-[2px] border ${
                  !answered
                    ? "border-bark-light"
                    : right
                      ? "border-moss bg-moss"
                      : "border-bark border-dashed bg-surface"
                }`}
              >
                <span className="sr-only">
                  Spørsmål {i + 1}:{" "}
                  {!answered ? "ikke besvart" : right ? "riktig" : "feil"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <QuestionView
        key={question.id}
        question={question}
        number={index + 1}
        total={total}
        sources={question.sourceIds.flatMap((id) =>
          sources.filter((s) => s.id === id),
        )}
        onAnswer={onAnswer}
        onNext={() => (index + 1 === total ? onDone() : setIndex(index + 1))}
      />
      {confirming && (
        <ConfirmDialog
          title="Avslutte forsøket?"
          cancelLabel="Fortsett forsøket"
          confirmLabel="Avslutt"
          onCancel={() => setConfirming(false)}
          onConfirm={onExit}
        >
          <p>Svarene dine lagres ikke.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
