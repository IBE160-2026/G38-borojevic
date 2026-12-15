"use client";

import { useSyncExternalStore } from "react";

// The Test Scenario of the running Demo Mode session, for the header badge
// (UX-DR26). Memory only; the session clears it when it ends.
let current: number | null = null;
const listeners = new Set<() => void>();

export function setDemoScenario(number: number | null): void {
  if (current === number) return;
  current = number;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The scenario number in the header, or null outside a scenario. */
export function useDemoScenario(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
