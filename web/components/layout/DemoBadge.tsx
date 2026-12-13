"use client";

import { useEffect, useState } from "react";

import { getStatus, type RunMode } from "@/lib/api";

/**
 * "DEMO · uten KI-nøkkel" while api runs in Demo Mode. Nothing if api is down
 * or in live mode. Meta type and allowed to wrap, so 200 % text still reflows.
 */
export function DemoBadge() {
  const [mode, setMode] = useState<RunMode | null>(null);

  useEffect(() => {
    let active = true;
    getStatus().then((status) => {
      if (active) setMode(status?.mode ?? null);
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
