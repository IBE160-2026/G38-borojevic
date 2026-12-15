"use client";

import { useRunMode } from "@/lib/api/mode";

import { useDemoScenario } from "./demo-scenario";

/**
 * "DEMO · uten KI-nøkkel" while api runs in Demo Mode. Nothing if api is down
 * or in live mode. Meta type and allowed to wrap, so 200 % text still reflows.
 */
export function DemoBadge() {
  const mode = useRunMode();
  const scenario = useDemoScenario();

  if (mode !== "demo") return null;
  return (
    <span
      data-testid="demo-badge"
      className="inline-flex items-center rounded-full bg-ink px-3 py-1 text-meta text-path-sand"
    >
      {scenario === null
        ? "DEMO · uten KI-nøkkel"
        : `DEMO · testscenario ${scenario}`}
    </span>
  );
}
