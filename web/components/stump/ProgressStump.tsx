"use client";

import { ringStates, useProgress, type Progress } from "@/lib/progress";

import { Stump, type StumpProps } from "./Stump";

type ProgressStumpProps = {
  /** Course step ids in `order`: one ring each. */
  stepIds: readonly string[];
  size?: StumpProps["size"];
  caption?: StumpProps["caption"];
  highlightedRing?: number | null;
};

/** The Stump for this browser's progress. Pending until storage is read. */
export function ProgressStump(props: ProgressStumpProps) {
  return <ProgressStumpView progress={useProgress()} {...props} />;
}

/**
 * The Stump for `progress`. Ring states come from the lib/progress
 * selectors; Quiz and Field Helper are locked until Epics 3 and 4 add their
 * selectors here, so pages never change.
 */
export function ProgressStumpView({
  progress,
  stepIds,
  ...rest
}: ProgressStumpProps & { progress: Progress | null }) {
  if (progress === null) {
    return <Stump rings={stepIds.map(() => "open")} pending {...rest} />;
  }
  return (
    <Stump
      rings={ringStates(progress, stepIds)}
      quiz={{ status: "locked" }}
      fieldHelper={{ status: "locked" }}
      {...rest}
    />
  );
}
