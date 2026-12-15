import { describe, expect, it, vi } from "vitest";

import {
  createProgressStore,
  currentStepId,
  emptyProgress,
  fieldHelperUnlocked,
  filledRingCount,
  parseProgress,
  quizUnlocked,
  ringStates,
  STORAGE_KEY,
  stepStatus,
  withStepCompleted,
  type Progress,
  type ProgressStorage,
} from "@/lib/progress";

// Story 2.3 (FR-3, AR7): the progress store and its selectors. Every matrix
// row that is store logic is covered here, so it runs while N = 1.

const IDS = ["step-a", "step-b", "step-c"];

const progress = (completedStepIds: string[], extra: Partial<Progress> = {}) =>
  ({ ...emptyProgress, completedStepIds, ...extra }) satisfies Progress;

/** A Storage stand-in that records every write. */
function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage = {
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      data.set(key, value);
    }),
  } satisfies ProgressStorage;
  return { storage, data };
}

const stored = (value: object) => ({ [STORAGE_KEY]: JSON.stringify(value) });

describe("parseProgress", () => {
  it("reads a missing key as the empty value", () => {
    expect(parseProgress(null)).toEqual({
      version: 1,
      completedStepIds: [],
      quizPassedAt: null,
      lastAttemptQuestionIds: [],
    });
  });

  it("reads a valid value as it is", () => {
    const value = progress(["step-a"], {
      quizPassedAt: "2026-12-14T10:00:00Z",
      lastAttemptQuestionIds: ["q-1"],
    });
    expect(parseProgress(JSON.stringify(value))).toEqual(value);
  });

  it("drops fields it does not know", () => {
    const value = progress(["step-a"]);
    expect(
      parseProgress(JSON.stringify({ ...value, extra: "x", streak: 3 })),
    ).toEqual(value);
  });

  it.each([
    ["corrupt JSON", "{bad"],
    ["an old version", JSON.stringify({ ...emptyProgress, version: 0 })],
    ["a newer version", JSON.stringify({ ...emptyProgress, version: 2 })],
    [
      "ids that are not strings",
      JSON.stringify({ ...emptyProgress, completedStepIds: [1, 2] }),
    ],
    [
      "quizPassedAt of the wrong type",
      JSON.stringify({ ...emptyProgress, quizPassedAt: 5 }),
    ],
    ["a missing field", JSON.stringify({ version: 1, completedStepIds: [] })],
    ["an array", "[]"],
    ["null", "null"],
    ["a number", "42"],
    ["a string", '"tekst"'],
    [
      "lastAttemptQuestionIds missing",
      JSON.stringify({ version: 1, completedStepIds: [], quizPassedAt: null }),
    ],
  ])("reads %s as the empty value, without throwing", (_name, raw) => {
    expect(parseProgress(raw)).toEqual(emptyProgress);
  });
});

describe("withStepCompleted", () => {
  it("appends the id and keeps the other fields", () => {
    const before = progress(["gone"], {
      quizPassedAt: "2026-12-14",
      lastAttemptQuestionIds: ["q-1"],
    });
    expect(withStepCompleted(before, "step-a")).toEqual({
      ...before,
      completedStepIds: ["gone", "step-a"],
    });
    expect(before.completedStepIds).toEqual(["gone"]);
  });

  it("returns the same object for a done step", () => {
    const before = progress(["step-a"]);
    expect(withStepCompleted(before, "step-a")).toBe(before);
  });
});

describe("selectors", () => {
  it("fresh: step 1 is current, later steps are locked", () => {
    const p = emptyProgress;
    expect(IDS.map((id) => stepStatus(p, IDS, id))).toEqual([
      "current",
      "locked",
      "locked",
    ]);
    expect(currentStepId(p, IDS)).toBe("step-a");
  });

  it("exactly one step is current until the course is complete", () => {
    for (let done = 0; done < IDS.length; done++) {
      const p = progress(IDS.slice(0, done));
      const states = IDS.map((id) => stepStatus(p, IDS, id));
      expect(states.filter((s) => s === "current")).toHaveLength(1);
      expect(states[done]).toBe("current");
      expect(currentStepId(p, IDS)).toBe(IDS[done]);
    }
    const all = progress(IDS);
    expect(IDS.map((id) => stepStatus(all, IDS, id))).toEqual([
      "done",
      "done",
      "done",
    ]);
    expect(currentStepId(all, IDS)).toBeNull();
  });

  it("order wins: a done step after an undone one is locked", () => {
    const p = progress(["step-a", "step-c"]);
    expect(IDS.map((id) => stepStatus(p, IDS, id))).toEqual([
      "done",
      "current",
      "locked",
    ]);
    expect(currentStepId(p, IDS)).toBe("step-b");
  });

  it("ignores unknown stored ids", () => {
    const p = progress(["step-removed", "step-a"]);
    expect(IDS.map((id) => stepStatus(p, IDS, id))).toEqual([
      "done",
      "current",
      "locked",
    ]);
    expect(quizUnlocked(progress(["step-removed"]), IDS)).toBe(false);
  });

  it("an id that is not in the course is locked", () => {
    expect(stepStatus(progress(IDS), IDS, "step-nope")).toBe("locked");
  });

  it("quizUnlocked needs every step, and a new step relocks it", () => {
    expect(quizUnlocked(progress(["step-a", "step-b"]), IDS)).toBe(false);
    const p = progress(IDS);
    expect(quizUnlocked(p, IDS)).toBe(true);
    const withNewStep = [...IDS, "step-d"];
    expect(quizUnlocked(p, withNewStep)).toBe(false);
    expect(currentStepId(p, withNewStep)).toBe("step-d");
    expect(stepStatus(p, withNewStep, "step-d")).toBe("current");
  });

  it("fieldHelperUnlocked follows quizPassedAt", () => {
    expect(fieldHelperUnlocked(emptyProgress)).toBe(false);
    expect(
      fieldHelperUnlocked(progress([], { quizPassedAt: "2026-12-14" })),
    ).toBe(true);
  });
});

// Story 2.4 (FR-3, AR7): the Stump's ring states and "N av M".
describe("ringStates and filledRingCount", () => {
  it("empty: ring 1 current, the rest open, nothing filled", () => {
    expect(ringStates(emptyProgress, IDS)).toEqual(["current", "open", "open"]);
    expect(filledRingCount(emptyProgress, IDS)).toBe(0);
  });

  it("partial: done rings first, then one current ring", () => {
    const p = progress(["step-a"]);
    expect(ringStates(p, IDS)).toEqual(["done", "current", "open"]);
    expect(filledRingCount(p, IDS)).toBe(1);
  });

  it("all done: every ring done, no current ring", () => {
    const p = progress(["step-c", "step-a", "step-b"]);
    expect(ringStates(p, IDS)).toEqual(["done", "done", "done"]);
    expect(filledRingCount(p, IDS)).toBe(3);
  });

  it("out of order: ring 3 stored without ring 2 stays open", () => {
    const p = progress(["step-a", "step-c"]);
    expect(ringStates(p, IDS)).toEqual(["done", "current", "open"]);
    expect(filledRingCount(p, IDS)).toBe(1);
    // Only a later ring stored: nothing is filled, ring 1 is current.
    const later = progress(["step-b"]);
    expect(ringStates(later, IDS)).toEqual(["current", "open", "open"]);
    expect(filledRingCount(later, IDS)).toBe(0);
  });

  it("unknown ids fill nothing", () => {
    const p = progress(["step-removed", "step-old"]);
    expect(ringStates(p, IDS)).toEqual(["current", "open", "open"]);
    expect(filledRingCount(p, IDS)).toBe(0);
    expect(filledRingCount(progress(["step-removed", "step-a"]), IDS)).toBe(1);
  });

  it("matches stepStatus ring by ring, and one ring per step", () => {
    for (const done of [[], ["step-a"], ["step-a", "step-c"], IDS]) {
      const p = progress(done);
      const states = ringStates(p, IDS);
      expect(states).toHaveLength(IDS.length);
      IDS.forEach((id, i) => {
        const status = stepStatus(p, IDS, id);
        expect(states[i]).toBe(status === "locked" ? "open" : status);
      });
    }
    expect(ringStates(emptyProgress, [])).toEqual([]);
    expect(filledRingCount(emptyProgress, [])).toBe(0);
  });
});

describe("createProgressStore", () => {
  it("fresh: reads empty and writes nothing until a step is completed", () => {
    const { storage } = fakeStorage();
    const store = createProgressStore(storage);
    expect(store.getSnapshot()).toEqual(emptyProgress);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("returns the same snapshot object while the stored string is unchanged", () => {
    const { storage } = fakeStorage(stored(progress(["step-a"])));
    const store = createProgressStore(storage);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("completeStep appends the id, writes version 1 and notifies", () => {
    const { storage, data } = fakeStorage();
    const store = createProgressStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);

    store.completeStep("step-a");
    store.completeStep("step-b");

    expect(JSON.parse(data.get(STORAGE_KEY)!)).toEqual({
      version: 1,
      completedStepIds: ["step-a", "step-b"],
      quizPassedAt: null,
      lastAttemptQuestionIds: [],
    });
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a", "step-b"]);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("completing a done step (a reread) writes nothing and keeps the string", () => {
    const raw = JSON.stringify(progress(["step-a"], { quizPassedAt: null }));
    const { storage, data } = fakeStorage({ [STORAGE_KEY]: raw });
    const store = createProgressStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);

    store.completeStep("step-a");

    expect(storage.setItem).not.toHaveBeenCalled();
    expect(data.get(STORAGE_KEY)).toBe(raw);
    expect(listener).not.toHaveBeenCalled();
  });

  it("keeps unknown ids and the quiz fields when it writes", () => {
    const { storage, data } = fakeStorage(
      stored(
        progress(["step-removed"], {
          quizPassedAt: "2026-12-14",
          lastAttemptQuestionIds: ["q-3"],
        }),
      ),
    );
    createProgressStore(storage).completeStep("step-a");
    expect(JSON.parse(data.get(STORAGE_KEY)!)).toEqual({
      version: 1,
      completedStepIds: ["step-removed", "step-a"],
      quizPassedAt: "2026-12-14",
      lastAttemptQuestionIds: ["q-3"],
    });
  });

  it.each([
    ["corrupt JSON", "{bad"],
    ["an old version", JSON.stringify({ ...emptyProgress, version: 0 })],
  ])("resets %s to empty, and the next write starts fresh", (_name, raw) => {
    const { storage, data } = fakeStorage({ [STORAGE_KEY]: raw });
    const store = createProgressStore(storage);
    expect(store.getSnapshot()).toEqual(emptyProgress);
    store.completeStep("step-a");
    expect(JSON.parse(data.get(STORAGE_KEY)!)).toEqual(progress(["step-a"]));
  });

  it("keeps progress in memory when storage throws, and does not crash", () => {
    const storage: ProgressStorage = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    const store = createProgressStore(storage);
    expect(store.getSnapshot()).toEqual(emptyProgress);
    expect(() => store.completeStep("step-a")).not.toThrow();
    expect(stepStatus(store.getSnapshot(), IDS, "step-b")).toBe("current");
  });

  it("keeps progress already read when reading starts to throw", () => {
    const { storage } = fakeStorage();
    const store = createProgressStore(storage);
    store.completeStep("step-a");
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a"]);

    storage.getItem.mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a"]);
    expect(stepStatus(store.getSnapshot(), IDS, "step-b")).toBe("current");
  });

  it("keeps progress in memory when only writing throws", () => {
    const { storage } = fakeStorage();
    storage.setItem.mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    const store = createProgressStore(storage);
    store.completeStep("step-a");
    store.completeStep("step-b");
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a", "step-b"]);
  });

  it("works in memory without storage", () => {
    const store = createProgressStore(null);
    store.completeStep("step-a");
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a"]);
  });

  it("notifies on a storage event for its key from another tab", () => {
    const { storage, data } = fakeStorage();
    const events = new EventTarget();
    const store = createProgressStore(storage, events);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const storageEvent = (key: string | null) =>
      Object.assign(new Event("storage"), { key });

    data.set(STORAGE_KEY, JSON.stringify(progress(["step-a"])));
    events.dispatchEvent(storageEvent("something-else"));
    expect(listener).not.toHaveBeenCalled();
    events.dispatchEvent(storageEvent(STORAGE_KEY));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().completedStepIds).toEqual(["step-a"]);
    events.dispatchEvent(storageEvent(null));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    events.dispatchEvent(storageEvent(STORAGE_KEY));
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
