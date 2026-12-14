import { useSyncExternalStore } from "react";

import {
  parseProgress,
  STORAGE_KEY,
  withAttemptRecorded,
  withStepCompleted,
  type Progress,
} from "./progress";

// Story 2.3 (FR-3, AR7): the only code that touches browser storage. One key,
// STORAGE_KEY. When storage throws (private mode, blocked, full), progress
// lives in memory for the rest of the session and "Ferdig" still works.

export type ProgressStorage = Pick<Storage, "getItem" | "setItem">;
type StorageEvents = Pick<
  EventTarget,
  "addEventListener" | "removeEventListener"
>;

export type ProgressStore = {
  subscribe: (listener: () => void) => () => void;
  /** The same object for the same stored string, as useSyncExternalStore needs. */
  getSnapshot: () => Progress;
  /** Marks a step done. A done step changes nothing and writes nothing. */
  completeStep: (stepId: string) => void;
  /** A graded attempt: stores its question ids, and a pass the first time. */
  recordAttempt: (
    questionIds: readonly string[],
    passed: boolean,
    now?: Date,
  ) => void;
};

/**
 * A progress store over `storage`. `null` storage means memory only. `events`
 * receives `storage` events from other tabs (the window in the browser).
 */
export function createProgressStore(
  storage: ProgressStorage | null,
  events: StorageEvents | null = null,
): ProgressStore {
  const listeners = new Set<() => void>();
  // undefined: storage works. A string or null: the in-memory fallback.
  let memory: string | null | undefined = storage ? undefined : null;
  let cachedRaw: string | null | undefined;
  let cached: Progress | undefined;

  function readRaw(): string | null {
    if (memory !== undefined) return memory;
    try {
      return storage!.getItem(STORAGE_KEY);
    } catch {
      // Keep what was already read this session, so the course does not
      // look reset when storage stops working mid-session.
      memory = cachedRaw ?? null;
      return memory;
    }
  }

  function writeRaw(raw: string) {
    if (memory === undefined) {
      try {
        storage!.setItem(STORAGE_KEY, raw);
        return;
      } catch {
        // Fall through to memory.
      }
    }
    memory = raw;
  }

  function notify() {
    for (const listener of listeners) listener();
  }

  function getSnapshot(): Progress {
    const raw = readRaw();
    if (cached === undefined || raw !== cachedRaw) {
      cachedRaw = raw;
      cached = parseProgress(raw);
    }
    return cached;
  }

  function onStorage(event: Event) {
    const key = (event as StorageEvent).key;
    // key is null when another tab cleared the whole storage.
    if (key === STORAGE_KEY || key === null) notify();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) events?.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          events?.removeEventListener("storage", onStorage);
        }
      };
    },
    getSnapshot,
    completeStep(stepId) {
      const before = getSnapshot();
      const after = withStepCompleted(before, stepId);
      if (after === before) return;
      writeRaw(JSON.stringify(after));
      notify();
    },
    recordAttempt(questionIds, passed, now = new Date()) {
      const after = withAttemptRecorded(
        getSnapshot(),
        questionIds,
        passed,
        now.toISOString(),
      );
      writeRaw(JSON.stringify(after));
      notify();
    },
  };
}

function browserStorage(): ProgressStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The app's store. On the server it is memory only and never read. */
export const progressStore = createProgressStore(
  browserStorage(),
  typeof window === "undefined" ? null : window,
);

/**
 * The stored progress, or null until it has been read: on the server and in
 * the first client render. Views show no state while it is null, so the
 * static HTML never shows a wrong one.
 */
export function useProgress(store: ProgressStore = progressStore) {
  return useSyncExternalStore<Progress | null>(
    store.subscribe,
    store.getSnapshot,
    () => null,
  );
}
