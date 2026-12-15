"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { LockState } from "@/components/content";
import { ProgressStump } from "@/components/stump";
import { Button } from "@/components/ui";
import type { Question, Source } from "@/lib/content/schemas";
import {
  currentStepId,
  progressStore,
  quizUnlocked,
  useProgress,
  type Progress,
} from "@/lib/progress";
import { resultMemory, selectAttempt } from "@/lib/quiz";

import { QuizAttempt } from "./QuizAttempt";
import { QuizResult } from "./QuizResult";

type EntryProps = {
  /** Course step ids in `order`. */
  stepIds: string[];
};

/**
 * /quiz (S3 and its lock state, Story 3.2). Open: the Course is complete and
 * "Start quizen" is offered. Locked: the way back to the current ring. Until
 * progress is read it shows nothing, so a reload never flashes a wrong state.
 * "Start quizen" selects 20 questions from the bank and runs the attempt
 * (Story 3.3). The attempt lives in memory only: leaving it or reloading drops
 * it, and `/quiz` then starts a new one.
 */
export function QuizEntry({
  stepIds,
  stepTitles,
  questions,
  sources,
}: EntryProps & {
  /** Course step titles, in the same order as `stepIds`. */
  stepTitles: string[];
  /** The whole Question Bank. */
  questions: Question[];
  sources: Source[];
}) {
  const router = useRouter();
  const progress = useProgress();
  const [attempt, setAttempt] = useState<Question[] | null>(null);
  // The result of the last attempt, in memory only (Story 3.4).
  const result = useSyncExternalStore(
    resultMemory.subscribe,
    resultMemory.getSnapshot,
    resultMemory.getServerSnapshot,
  );

  function start() {
    resultMemory.forget();
    setAttempt(
      selectAttempt(
        questions,
        progress?.lastAttemptQuestionIds ?? [],
        Math.floor(Math.random() * 2 ** 32),
      ),
    );
  }

  if (
    attempt !== null &&
    progress !== null &&
    quizUnlocked(progress, stepIds)
  ) {
    return (
      <QuizAttempt
        questions={attempt}
        sources={sources}
        onGraded={(asked, grade) => {
          progressStore.recordAttempt(
            asked.map((q) => q.id),
            grade.passed,
          );
          resultMemory.remember(grade);
        }}
        onDone={() => setAttempt(null)}
        onExit={() => router.push("/kurs")}
      />
    );
  }

  if (result !== null && progress !== null && quizUnlocked(progress, stepIds)) {
    return (
      <QuizResult
        grade={result.grade}
        steps={stepIds.map((id, i) => ({ id, title: stepTitles[i] }))}
        onRetry={start}
        onDone={() => {
          resultMemory.forget();
          router.push("/kurs");
        }}
      />
    );
  }

  return (
    <QuizEntryView progress={progress} stepIds={stepIds} onStart={start} />
  );
}

export function QuizEntryView({
  progress,
  stepIds,
  onStart,
}: EntryProps & { progress: Progress | null; onStart?: () => void }) {
  if (progress === null) return null;

  if (!quizUnlocked(progress, stepIds)) {
    // Not unlocked means some step is not done, so there is a current one.
    const current = currentStepId(progress, stepIds) ?? stepIds[0];
    // The stump over the lock, like S6: the dashed bark says what is locked.
    return (
      <div className="flex flex-col gap-5">
        <div className="flex w-full max-w-[200px] justify-center self-center lg:self-start">
          <ProgressStump stepIds={stepIds} size="full" caption="hidden" />
        </div>
        <LockState
          message={`Låst til ring ${stepIds.length} er fylt.`}
          action={{
            href: `/kurs/${current}`,
            label: `Fortsett: ring ${stepIds.indexOf(current) + 1}`,
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex w-full max-w-[320px] justify-center self-center lg:self-start">
        <ProgressStump stepIds={stepIds} size="full" caption="hidden" />
      </div>
      <p className="max-w-reading text-body">
        Kurset er ferdig, og alle ringene er fylt. Quizen er åpen.
      </p>
      <Button onClick={onStart}>Start quizen</Button>
    </div>
  );
}
