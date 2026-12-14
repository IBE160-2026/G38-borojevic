import type { Metadata } from "next";

import { AppShell, BackLink } from "@/components/layout";
import { QuizEntry } from "@/features/quiz/QuizEntry";
import {
  ContentError,
  loadCourse,
  loadQuestionBank,
  loadSources,
} from "@/lib/content";
import { QUESTION_COUNT } from "@/lib/quiz";

export const metadata: Metadata = {
  title: "Quiz – Felleklar",
};

// Static: the step ids are read at build time. Whether the Quiz is open or
// locked comes from this browser's progress after load (Story 3.2).
export default function QuizPage() {
  const course = loadCourse();
  const stepIds = course.map((step) => step.id);
  const stepTitles = course.map((step) => step.title);
  const { questions } = loadQuestionBank();
  const sources = loadSources();
  if (questions.length < QUESTION_COUNT) {
    throw new ContentError(
      "quiz/question-bank.json",
      "questions",
      `banken har ${questions.length} spørsmål, men et forsøk trenger ${QUESTION_COUNT}`,
    );
  }
  // An unknown source id stops the build, like on a course step.
  for (const question of questions) {
    for (const id of question.sourceIds) {
      if (!sources.some((source) => source.id === id)) {
        throw new ContentError(
          "quiz/question-bank.json",
          `${question.id}.sourceIds`,
          `${id} finnes ikke i sources.json`,
        );
      }
    }
  }

  return (
    <AppShell backLink={<BackLink href="/kurs" label="Innhold" />}>
      <div className="mx-auto flex w-full max-w-page flex-col gap-5 px-margin-mobile py-7 wrap-break-word lg:px-6">
        <h1 className="font-serif text-heading-1 text-ink">Quiz</h1>
        <QuizEntry
          stepIds={stepIds}
          stepTitles={stepTitles}
          questions={questions}
          sources={sources}
        />
      </div>
    </AppShell>
  );
}
