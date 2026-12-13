"use client";

import { useEffect, useState } from "react";

import { getStatus, type RunMode } from "@/lib/api";

// One status call per page load. Pages each compose their own AppShell, so
// client-side navigation remounts the badge; it reuses this result instead of
// refetching and starts from the known mode, so the header does not flicker.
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
 * "DEMO · uten KI-nøkkel" while api runs in Demo Mode. Nothing if api is down
 * or in live mode. Meta type and allowed to wrap, so 200 % text still reflows.
 */
export function DemoBadge() {
  // knownMode is undefined during SSR and hydration, so markup matches.
  const [mode, setMode] = useState<RunMode | null>(knownMode ?? null);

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

  if (mode !== "demo") return null;
  return (
    <span
      data-testid="demo-badge"
      className="inline-flex items-center rounded-full bg-ink px-3 py-1 text-meta text-path-sand"
    >
      DEMO · uten KI-nøkkel
    </span>
  );
}
