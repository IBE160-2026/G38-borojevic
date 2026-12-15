"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { prefersReducedMotion, recentlyFinished } from "@/lib/motion";
import {
  fieldHelperUnlocked,
  quizUnlocked,
  ringStates,
  useProgress,
  type Progress,
  type RingState,
} from "@/lib/progress";

import { Stump, type StumpProps } from "./Stump";

type ProgressStumpProps = {
  /** Course step ids in `order`: one ring each. */
  stepIds: readonly string[];
  size?: StumpProps["size"];
  caption?: StumpProps["caption"];
  highlightedRing?: number | null;
  /** The current ring fades in (a step has just opened). */
  brightenCurrent?: boolean;
  /** 0-based rings with a knot (Story 3.4). */
  knots?: StumpProps["knots"];
  /** An attempt's result on the bark and core (Story 3.4). */
  attempt?: Pick<NonNullable<StumpProps["quiz"]>, "segments" | "passed">;
};

/**
 * The Stump for this browser's progress. Pending until storage is read. When a
 * step was finished a moment ago (Story 2.7), the first paint shows the rings
 * as they were, and the next frames let the CSS fill the finished ring and turn
 * the next one ochre. With reduced motion the CSS transition is off, so the
 * end state is the same and simply appears.
 */
export function ProgressStump(props: ProgressStumpProps) {
  const progress = useProgress();
  const [from, setFrom] = useState<string | null>(null);
  const started = useRef(false);

  useLayoutEffect(() => {
    if (progress === null || started.current) return;
    started.current = true;
    // Reduced motion: no "before" frames, the end state shows at once.
    if (prefersReducedMotion()) return;
    const id = recentlyFinished();
    if (!id) return;
    // Before the first paint, so the "before" state is what shows first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrom(id);
    // Not cancelled on cleanup: Strict Mode runs the cleanup once in dev, and
    // setting state after an unmount is harmless.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setFrom(null));
    });
  }, [progress]);

  return <ProgressStumpView progress={progress} enterFrom={from} {...props} />;
}

/**
 * The Stump for `progress`. Ring states come from the lib/progress
 * selectors. The bark opens from `quizUnlocked` (Story 3.2); the core opens
 * from `fieldHelperUnlocked` (Story 4.4).
 */
export function ProgressStumpView({
  progress,
  stepIds,
  enterFrom = null,
  attempt,
  ...rest
}: ProgressStumpProps & {
  progress: Progress | null;
  /** A step id that was just finished: draw the rings as they were before it. */
  enterFrom?: string | null;
}) {
  if (progress === null) {
    return <Stump rings={stepIds.map(() => "open")} pending {...rest} />;
  }
  const rings: RingState[] = [...ringStates(progress, stepIds)];
  const at = enterFrom ? stepIds.indexOf(enterFrom) : -1;
  if (at !== -1 && rings[at] === "done") {
    rings[at] = "current";
    if (rings[at + 1] === "current") rings[at + 1] = "open";
  }
  return (
    <Stump
      rings={rings}
      quiz={{
        status: quizUnlocked(progress, stepIds) ? "open" : "locked",
        ...attempt,
      }}
      fieldHelper={{
        status: fieldHelperUnlocked(progress) ? "open" : "locked",
      }}
      {...rest}
    />
  );
}
