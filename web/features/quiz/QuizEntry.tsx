"use client";

import { LockState } from "@/components/content";
import { ProgressStump } from "@/components/stump";
import { Button } from "@/components/ui";
import {
  currentStepId,
  quizUnlocked,
  useProgress,
  type Progress,
} from "@/lib/progress";

type EntryProps = {
  /** Course step ids in `order`. */
  stepIds: string[];
};

/**
 * /quiz (S3 and its lock state, Story 3.2). Open: the Course is complete and
 * "Start quizen" is offered. Locked: the way back to the current ring. Until
 * progress is read it shows nothing, so a reload never flashes a wrong state.
 * The attempt itself arrives with Story 3.3 (`onStart`).
 */
export function QuizEntry(props: EntryProps & { onStart?: () => void }) {
  return <QuizEntryView progress={useProgress()} {...props} />;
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
    return (
      <LockState
        message={`Låst til ring ${stepIds.length} er fylt.`}
        action={{
          href: `/kurs/${current}`,
          label: `Fortsett: ring ${stepIds.indexOf(current) + 1}`,
        }}
      />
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
