import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ABORT_MS,
  SLOW_MS,
  createCheckRunner,
  type CheckState,
} from "@/features/field-helper/checkRun";
import type { CheckRequest, CheckResponse } from "@/lib/api";

// Story 4.5 (AR23, AR25, #25): one check at a time. "Prøv igjen" aborts the
// open request before it sends again, and a late answer from it is ignored.

const request = { planText: "plan" } as CheckRequest;
const answer = (reply: string) =>
  ({ reply, warnings: ["DIAMETER_20_PLUS"] }) as unknown as CheckResponse;

function setup() {
  const calls: {
    signal: AbortSignal;
    resolve: (r: CheckResponse) => void;
    reject: (e: unknown) => void;
  }[] = [];
  let state: CheckState = { phase: "idle" };
  const answered: string[] = [];
  const runner = createCheckRunner(
    (_req, signal) =>
      new Promise<CheckResponse>((resolve, reject) => {
        calls.push({ signal, resolve, reject });
        signal.addEventListener("abort", () => reject(new Error("aborted")));
      }),
    (next) => {
      state = next(state);
    },
    (response) => answered.push(response.reply),
  );
  return { runner, calls, answered, state: () => state };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("createCheckRunner", () => {
  it("shows the slow notice at 30 s and aborts at 55 s", async () => {
    const { runner, calls, state } = setup();
    runner.start(request);
    expect(state()).toEqual({ phase: "waiting", slow: false });
    vi.advanceTimersByTime(SLOW_MS);
    expect(state()).toEqual({ phase: "waiting", slow: true });
    vi.advanceTimersByTime(ABORT_MS - SLOW_MS);
    expect(calls[0].signal.aborted).toBe(true);
    await vi.runAllTimersAsync();
    expect(state()).toEqual({ phase: "error" });
  });

  it("'Prøv igjen' aborts the open request before sending again", async () => {
    const { runner, calls, answered, state } = setup();
    runner.start(request);
    vi.advanceTimersByTime(SLOW_MS);
    runner.start(request);
    expect(calls).toHaveLength(2);
    expect(calls[0].signal.aborted).toBe(true);
    expect(calls[1].signal.aborted).toBe(false);
    // The first request's abort error does not end the new run.
    await vi.advanceTimersByTimeAsync(0);
    expect(state()).toEqual({ phase: "waiting", slow: false });

    calls[1].resolve(answer("andre"));
    await vi.advanceTimersByTimeAsync(0);
    expect(state()).toMatchObject({ phase: "answer" });
    expect(answered).toEqual(["andre"]);
    // No timer from either run is left to change the answer.
    await vi.runAllTimersAsync();
    expect(state()).toMatchObject({ phase: "answer" });
  });

  it("stop aborts and ignores a late answer", async () => {
    const { runner, calls, answered, state } = setup();
    runner.start(request);
    runner.stop();
    expect(calls[0].signal.aborted).toBe(true);
    calls[0].resolve(answer("sen"));
    await vi.runAllTimersAsync();
    expect(answered).toEqual([]);
    expect(state()).toEqual({ phase: "waiting", slow: false });
  });
});
