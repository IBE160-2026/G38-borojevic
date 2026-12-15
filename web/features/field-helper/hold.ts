// Story 4.4 (FR-10, UX-DR16): the arithmetic of the Hold-ring. Pure, so the
// 2 s rule is tested without a browser or a clock.

/** How long the ring must be held to confirm the Safety Gate. */
export const HOLD_MS = 2000;
/** A press shorter than this is a tap: it shows the hint and does nothing. */
export const TAP_MS = 400;

/** How full the ring is after `elapsedMs` of holding: 0 to 1. */
export function holdProgress(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  return Math.min(1, elapsedMs / HOLD_MS);
}

export type ReleaseOutcome = "confirm" | "tap" | "cancel";

/**
 * What a release after `elapsedMs` means. Only a full hold confirms. A tap
 * shows the hint; anything in between just empties the ring.
 */
export function releaseOutcome(elapsedMs: number): ReleaseOutcome {
  if (elapsedMs >= HOLD_MS) return "confirm";
  return elapsedMs < TAP_MS ? "tap" : "cancel";
}
