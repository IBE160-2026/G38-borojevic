"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui";
import { markJustFinished } from "@/lib/motion";
import {
  progressStore,
  stepStatus,
  useProgress,
  type StepStatus,
} from "@/lib/progress";
import { resultMemory } from "@/lib/quiz";

/**
 * The step's one primary action, at the end (UX-DR7). The current step is
 * marked done and the next one opens ("Ferdig" on the last step opens the
 * Quiz at /quiz). A done step is a reread: back to /kurs, and nothing is written.
 */
export function StepFinish({
  stepIds,
  index,
}: {
  /** Course step ids in `order`. */
  stepIds: string[];
  index: number;
}) {
  const router = useRouter();
  const progress = useProgress();
  // A reread opened from a Knot row on the quiz result (Story 3.4).
  const memory = useSyncExternalStore(
    resultMemory.subscribe,
    resultMemory.getSnapshot,
    resultMemory.getServerSnapshot,
  );
  // Set on the first "Ferdig" click until the route changes: completeStep
  // re-renders this step as done before the next page opens, so keep the
  // current-step button (and focus) and ignore a second click.
  const [leaving, setLeaving] = useState(false);
  const leavingRef = useRef(false);
  // The route stays mounted but hidden (Activity): reset when it is hidden.
  useLayoutEffect(
    () => () => {
      leavingRef.current = false;
      setLeaving(false);
    },
    [],
  );
  const id = stepIds[index];
  const status = leaving
    ? "current"
    : progress && stepStatus(progress, stepIds, id);
  const isLast = index === stepIds.length - 1;

  return (
    <StepFinishView
      status={status}
      isLast={isLast}
      fromResult={memory?.rereadStepId === id}
      onFinish={() => {
        if (leavingRef.current) return;
        leavingRef.current = true;
        setLeaving(true);
        markJustFinished(id);
        progressStore.completeStep(id);
        router.push(finishHref(stepIds, index));
      }}
      onBack={() => router.push("/kurs")}
      onBackToResult={() => {
        resultMemory.endReread();
        router.push("/quiz");
      }}
    />
  );
}

/** Where "Ferdig" goes: the next step, or /quiz after the last one (S3). */
export function finishHref(stepIds: readonly string[], index: number) {
  return index === stepIds.length - 1 ? "/quiz" : `/kurs/${stepIds[index + 1]}`;
}

export function StepFinishView({
  status,
  isLast,
  fromResult = false,
  onFinish,
  onBack,
  onBackToResult,
}: {
  status: StepStatus | null;
  isLast: boolean;
  /** Reread from a Knot row: the way back is the quiz result. */
  fromResult?: boolean;
  onFinish?: () => void;
  onBack?: () => void;
  onBackToResult?: () => void;
}) {
  if (status === "current") {
    return (
      <div className="flex flex-col items-start pt-2">
        <Button onClick={onFinish}>
          {isLast ? "Ferdig" : "Ferdig, neste ring"}
        </Button>
      </div>
    );
  }
  if (status === "done" && fromResult) {
    return (
      <div className="flex flex-col items-start gap-3 pt-2">
        <p className="text-meta text-ink-secondary">
          Du leser igjen. Fremgangen din endres ikke.
        </p>
        <Button onClick={onBackToResult}>Tilbake til resultatet</Button>
      </div>
    );
  }
  if (status === "done") {
    return (
      <div className="flex flex-col items-start gap-3 pt-2">
        <p className="text-meta text-ink-secondary">
          Du leser igjen. Fremgangen din endres ikke.
        </p>
        <Button onClick={onBack}>Ferdig, tilbake til Innhold</Button>
      </div>
    );
  }
  // Not read yet, or locked (the gate shows the LockState instead).
  return null;
}
