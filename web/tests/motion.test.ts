import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  MOTION,
  MOTION_CSS_VARS,
  markJustFinished,
  motionMs,
  prefersReducedMotion,
  recentlyFinished,
} from "@/lib/motion";

// Story 2.7 (UX-DR32, UX-DR33, AR24).

describe("lib/motion timing values", () => {
  it("keeps zooms and fills at 400–600 ms and small changes at 150–250 ms", () => {
    for (const ms of [MOTION.zoomMs, MOTION.growMs]) {
      expect(ms).toBeGreaterThanOrEqual(400);
      expect(ms).toBeLessThanOrEqual(600);
    }
    expect(MOTION.smallMs).toBeGreaterThanOrEqual(150);
    expect(MOTION.smallMs).toBeLessThanOrEqual(250);
    expect(MOTION.easing).toBe("ease-out");
  });

  it("defines the same values as CSS custom properties in globals.css", () => {
    const css = readFileSync(
      fileURLToPath(new URL("../app/globals.css", import.meta.url)),
      "utf-8",
    );
    for (const [name, value] of Object.entries(MOTION_CSS_VARS)) {
      expect(css).toContain(`${name}: ${value};`);
    }
  });
});

describe("reduced-motion helper", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is false where matchMedia does not exist", () => {
    expect(prefersReducedMotion()).toBe(false);
  });

  it("follows the media query", () => {
    vi.stubGlobal("window", {
      matchMedia: (query: string) => ({
        matches: query.includes("reduce"),
      }),
    });
    expect(prefersReducedMotion()).toBe(true);
    expect(motionMs(500)).toBe(0);
  });

  it("returns the duration when motion is allowed", () => {
    expect(motionMs(500, false)).toBe(500);
    expect(motionMs(500, true)).toBe(0);
  });
});

describe("the just-finished note", () => {
  it("is there for 4 s, and is not cleared by reading it", () => {
    markJustFinished("step-a", 1000);
    expect(recentlyFinished(1000)).toBe("step-a");
    expect(recentlyFinished(1000)).toBe("step-a");
    expect(recentlyFinished(4999)).toBe("step-a");
    expect(recentlyFinished(5000)).toBeNull();
  });

  it("keeps only the latest step", () => {
    markJustFinished("step-a", 1000);
    markJustFinished("step-b", 1500);
    expect(recentlyFinished(2000)).toBe("step-b");
  });
});
