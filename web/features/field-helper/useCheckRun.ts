"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { checkField, type CheckRequest } from "@/lib/api";

import { ABORT_MS, SLOW_MS, mergeCodes, type CheckState } from "./checkRun";

/**
 * Runs one check at a time (AR23, AR25). Slow notice at 30 s, abort at 55 s,
 * and any failure ends in the one error state: a partial answer is never kept.
 */
export function useCheckRun(): {
  state: CheckState;
  /** Union of every Warning code answered in this session. */
  warned: string[];
  start: (request: CheckRequest) => void;
} {
  const [state, setState] = useState<CheckState>({ phase: "idle" });
  const [warned, setWarned] = useState<string[]>([]);
  const current = useRef<{
    controller: AbortController;
    timers: ReturnType<typeof setTimeout>[];
  } | null>(null);

  const stop = useCallback(() => {
    const run = current.current;
    current.current = null;
    if (!run) return;
    run.timers.forEach(clearTimeout);
    run.controller.abort();
  }, []);

  const start = useCallback(
    (request: CheckRequest) => {
      stop();
      const controller = new AbortController();
      const run = {
        controller,
        timers: [
          setTimeout(
            () =>
              setState((now) =>
                now.phase === "waiting"
                  ? { phase: "waiting", slow: true }
                  : now,
              ),
            SLOW_MS,
          ),
          setTimeout(() => controller.abort(), ABORT_MS),
        ],
      };
      current.current = run;
      setState({ phase: "waiting", slow: false });

      const finish = (next: CheckState) => {
        // A run that was replaced or stopped has no say any more.
        if (current.current !== run) return;
        current.current = null;
        run.timers.forEach(clearTimeout);
        if (next.phase === "answer") {
          setWarned((prev) => mergeCodes(prev, next.response.warnings));
        }
        setState(next);
      };
      checkField(request, controller.signal).then(
        (response) => finish({ phase: "answer", response }),
        () => finish({ phase: "error" }),
      );
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { state, warned, start };
}
