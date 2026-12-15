"use client";

import { useEffect, useRef, useState } from "react";

import { setDemoScenario } from "@/components/layout/demo-scenario";
import type {
  RiskCheckForm as RiskCheckFormContent,
  SafetyGate as SafetyGateText,
  SafetyTexts,
  Scenario,
} from "@/lib/content/schemas";

import { AnswerView, ErrorView, PlanBubble, WaitingBubble } from "./AnswerView";
import { buildRequest, safetyLines } from "./checkRun";
import { RiskCheckForm } from "./RiskCheckForm";
import { HardStopScreen } from "./SafetyScreens";
import { SawOffStrip } from "./SawOffStrip";
import { ScenarioChooser } from "./ScenarioChooser";
import { newSessionId } from "./session";
import { useCheckRun } from "./useCheckRun";

/**
 * The session after the gate in Demo Mode (S12, S8, S9): the saw-off strip
 * first, pinned, then the chooser, the pre-filled form and the answer. Picking
 * a scenario starts a new `sessionId`; the header shows its number.
 */
export function DemoSession({
  gate,
  scenarios,
  form,
  texts,
  onNewSession,
}: {
  gate: SafetyGateText;
  scenarios: Scenario[];
  form: RiskCheckFormContent;
  texts: SafetyTexts;
  onNewSession: () => void;
}) {
  const [picked, setPicked] = useState<{
    scenario: Scenario;
    sessionId: string;
  } | null>(null);
  const { state, warned, start } = useCheckRun();
  const heading = useRef<HTMLHeadingElement>(null);

  const stopCodes = state.phase === "answer" ? state.response.hardStops : [];
  const stopped = stopCodes.length > 0;
  const screen = picked === null ? "chooser" : stopped ? "stop" : state.phase;
  // The ring that was held is gone, and every screen change is an instant
  // swap: put focus on the heading of the new screen.
  useEffect(() => {
    // S10 replaces a page the user may have scrolled: bring its heading into view.
    heading.current?.focus({ preventScroll: screen !== "stop" });
  }, [screen]);

  const number = picked?.scenario.number ?? null;
  useEffect(() => {
    setDemoScenario(number);
    return () => setDemoScenario(null);
  }, [number]);

  const send = () => {
    if (picked) start(buildRequest(picked.sessionId, picked.scenario));
  };

  if (stopped && state.phase === "answer") {
    // S10: an instant swap, no answer, no input, and nothing is sent again.
    return (
      <div data-testid="field-helper-session" className="flex flex-1 flex-col">
        <SawOffStrip text={gate.strip} />
        <HardStopScreen
          lines={safetyLines(
            stopCodes,
            texts.hardStops,
            state.response.facts.diameterCm ?? null,
          )}
          headingRef={heading}
          onEnd={onNewSession}
        />
      </div>
    );
  }

  return (
    <div data-testid="field-helper-session" className="flex flex-col">
      <SawOffStrip text={gate.strip} />
      <div className="mx-auto flex w-full max-w-reading flex-col gap-5 px-margin-mobile py-7 wrap-break-word">
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-serif text-heading-1 text-ink focus:outline-none"
        >
          Felthjelper
        </h1>
        {picked === null && (
          <ScenarioChooser
            scenarios={scenarios}
            onPick={(scenario) =>
              setPicked({ scenario, sessionId: newSessionId() })
            }
          />
        )}
        {picked !== null && state.phase === "idle" && (
          <RiskCheckForm
            content={form}
            form={picked.scenario.form}
            scenario={picked.scenario}
            editable={false}
            onSend={send}
          />
        )}
        {picked !== null && state.phase === "waiting" && (
          <>
            <PlanBubble text={picked.scenario.planText} />
            <WaitingBubble slow={state.slow} onRetry={send} />
          </>
        )}
        {picked !== null && state.phase === "error" && (
          <>
            <PlanBubble text={picked.scenario.planText} />
            <ErrorView onRetry={send} onEnd={onNewSession} />
          </>
        )}
        {/* Always rendered: the reply region is in the page before Send. */}
        <AnswerView
          planText={picked?.scenario.planText ?? ""}
          response={state.phase === "answer" ? state.response : null}
          warned={warned}
          texts={texts}
          demo
          onNewSession={onNewSession}
        />
      </div>
    </div>
  );
}
