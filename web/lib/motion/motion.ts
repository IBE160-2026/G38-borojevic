import { useSyncExternalStore } from "react";

// Story 2.7 (UX-DR32, UX-DR33, AR24): the shared motion values. Zooms and
// fills take 400–600 ms ease-out, small changes 150–250 ms. The CSS in
// app/globals.css reads the same numbers from custom properties; a test keeps
// the two in step. The Quiz and the Field Helper reuse this module.

export const MOTION = {
  /** Zooms and fills: the stump zooming in, a ring filling. */
  zoomMs: 500,
  /** The step illustration growing out of its ring. */
  growMs: 500,
  /** Small changes: a ring brightening, the tick drawing, the list sliding. */
  smallMs: 200,
  easing: "ease-out",
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** The CSS custom properties globals.css must define, from the values above. */
export const MOTION_CSS_VARS = {
  "--motion-zoom": `${MOTION.zoomMs}ms`,
  "--motion-grow": `${MOTION.growMs}ms`,
  "--motion-small": `${MOTION.smallMs}ms`,
  "--motion-ease": MOTION.easing,
} as const;

/** True when the user asked for less motion. False where it cannot be read. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

/** A duration that is 0 (an instant swap) when motion is reduced. */
export function motionMs(ms: number, reduced = prefersReducedMotion()): number {
  return reduced ? 0 : ms;
}

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Live value of the reduced-motion setting. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}

// "Ferdig, neste ring" navigates at once, so the page that opens next cannot
// see the change happen. StepFinish leaves a short note here, and the stump
// and the contents read it to play the fill, the ochre swap and the tick.
const FINISHED_WINDOW_MS = 4000;
let finished: { id: string; at: number } | null = null;

/** Note that this step was just finished. */
export function markJustFinished(id: string, now = Date.now()) {
  finished = { id, at: now };
}

/** The step finished a moment ago, or null. Reading does not clear it. */
export function recentlyFinished(now = Date.now()): string | null {
  return finished && now - finished.at < FINISHED_WINDOW_MS
    ? finished.id
    : null;
}

const noSubscribe = () => () => {};

/**
 * `recentlyFinished()` for a component. Null while prerendering (no clock
 * reads there), then the real value once it runs in the browser.
 */
export function useRecentlyFinished(): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => recentlyFinished(),
    () => null,
  );
}
