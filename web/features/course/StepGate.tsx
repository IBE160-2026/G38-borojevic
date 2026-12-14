"use client";

import type { ReactNode } from "react";

import { LockState } from "@/components/content";
import {
  currentStepId,
  stepStatus,
  useProgress,
  type Progress,
} from "@/lib/progress";

import { stepFrameClass } from "./frame";
import { StepHeading } from "./StepHeading";

type GateProps = {
  /** Course step ids in `order`. */
  stepIds: string[];
  /** This step's position in `stepIds`. */
  index: number;
  title: string;
  children: ReactNode;
};

/**
 * Shows the step only when every earlier step is done (FR-3). Until progress
 * is read it shows nothing, so the static HTML never shows a wrong state.
 */
export function StepGate(props: GateProps) {
  return <StepGateView progress={useProgress()} {...props} />;
}

export function StepGateView({
  progress,
  stepIds,
  index,
  title,
  children,
}: GateProps & { progress: Progress | null }) {
  if (progress === null) return null;
  if (stepStatus(progress, stepIds, stepIds[index]) !== "locked") {
    return children;
  }

  // A locked step always has an earlier step that is not done.
  const current = currentStepId(progress, stepIds) ?? stepIds[0];
  return (
    <article className={stepFrameClass}>
      <StepHeading>{title}</StepHeading>
      <LockState
        message="Ta stegene i rekkefølge."
        action={{
          href: `/kurs/${current}`,
          label: `Fortsett: ring ${stepIds.indexOf(current) + 1}`,
        }}
      />
    </article>
  );
}
