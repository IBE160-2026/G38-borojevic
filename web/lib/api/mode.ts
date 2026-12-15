"use client";

import { useEffect, useState } from "react";

import { getStatus, type RunMode } from "./index";

// One status call per page load. Pages each compose their own AppShell, so
// client-side navigation remounts the components that read the mode; they
// reuse this result instead of refetching and start from the known mode, so
// nothing flickers.
let statusPromise: Promise<RunMode | null> | null = null;
let knownMode: RunMode | null | undefined;

function loadMode(): Promise<RunMode | null> {
  statusPromise ??= getStatus().then((status) => {
    knownMode = status?.mode ?? null;
    return knownMode;
  });
  return statusPromise;
}

/**
 * The run mode from `/api/status`, the only source of it. null until it is
 * known, and for good when api is unreachable: callers show nothing then,
 * never a guessed mode.
 */
export function useRunMode(): RunMode | null {
  return useRunModeResult() ?? null;
}

/**
 * Like useRunMode, but tells "still loading" (undefined) from "api is down"
 * (null), so a page can show an error state instead of a guessed mode (AD-12).
 */
export function useRunModeResult(): RunMode | null | undefined {
  // knownMode is undefined during SSR and hydration, so markup matches.
  const [mode, setMode] = useState<RunMode | null | undefined>(knownMode);

  useEffect(() => {
    if (knownMode !== undefined) return;
    let active = true;
    loadMode().then((loaded) => {
      if (active) setMode(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return mode;
}
