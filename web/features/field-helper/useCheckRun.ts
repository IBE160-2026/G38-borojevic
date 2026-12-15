"use client";

import { useEffect, useState } from "react";

import { checkField, type CheckRequest } from "@/lib/api";

import { createCheckRunner, mergeCodes, type CheckState } from "./checkRun";

/**
 * Runs one check at a time (AR23, AR25). Slow notice at 30 s, abort at 55 s,
 * and any failure ends in the one error state: a partial answer is never kept.
 * The logic is `createCheckRunner`; this hook only holds the state.
 */
export function useCheckRun(): {
  state: CheckState;
  /** Union of every Warning code answered in this session. */
  warned: string[];
  start: (request: CheckRequest) => void;
} {
  const [state, setState] = useState<CheckState>({ phase: "idle" });
  const [warned, setWarned] = useState<string[]>([]);
  const [runner] = useState(() =>
    createCheckRunner(checkField, setState, (response) =>
      setWarned((prev) => mergeCodes(prev, response.warnings)),
    ),
  );

  useEffect(() => runner.stop, [runner]);

  return { state, warned, start: runner.start };
}
