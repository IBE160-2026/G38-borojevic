"use client";

import { useLayoutEffect, useState } from "react";

import { LiveRegion, Button } from "@/components/ui";
import { useRunMode, useRunModeResult } from "@/lib/api/mode";
import type {
  PrivacyNotice,
  RiskCheckForm,
  SafetyGate as SafetyGateText,
  SafetyTexts,
  Scenario,
} from "@/lib/content/schemas";
import { fieldHelperUnlocked, useProgress } from "@/lib/progress";

import { DemoSession } from "./DemoSession";
import { FieldHelperLock } from "./FieldHelperLock";
import { LiveSession } from "./LiveSession";
import { SafetyGate } from "./SafetyGate";
import { SawOffStrip } from "./SawOffStrip";
import { newSessionId } from "./session";

/**
 * /felthjelper (S6, S7, FR-9, FR-10, AR15). Until progress is read it shows
 * only the page heading, so a reload never flashes a wrong state. Locked, it
 * is S6. Open, every session starts at the Safety Gate; the session component
 * is keyed by its id and owns the confirmed flag, so a new id means a new gate.
 */
export function FieldHelper({
  stepIds,
  gate,
  scenarios,
  form,
  texts,
  privacy,
}: {
  /** Course step ids in `order`. */
  stepIds: string[];
  gate: SafetyGateText;
  scenarios: Scenario[];
  form: RiskCheckForm;
  texts: SafetyTexts;
  privacy: PrivacyNotice;
}) {
  const progress = useProgress();
  const mode = useRunMode();
  // Null while prerendering: a random id cannot be made at build time.
  const [sessionId, setSessionId] = useState<string | null>(null);

  // A hidden route keeps its client state (Activity), so the session is reset
  // when the page is hidden or unmounted: reopening always starts at S7.
  useLayoutEffect(() => {
    // Before the first paint, so the gate never shows with a stale session.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessionId(newSessionId());
    return () => setSessionId(newSessionId());
  }, []);

  if (progress === null) {
    return (
      <div className="mx-auto w-full max-w-page px-margin-mobile py-7 lg:px-6">
        <h1 className="font-serif text-heading-1 text-ink">Felthjelper</h1>
      </div>
    );
  }
  if (!fieldHelperUnlocked(progress)) {
    return (
      <FieldHelperLock progress={progress} stepIds={stepIds} mode={mode} />
    );
  }
  return (
    <Session
      key={sessionId ?? "new"}
      gate={gate}
      scenarios={scenarios}
      form={form}
      texts={texts}
      privacy={privacy}
      onNewSession={() => setSessionId(newSessionId())}
    />
  );
}

/** One Field Helper session. `confirmed` lives here and nowhere else. */
function Session({
  gate,
  scenarios,
  form,
  texts,
  privacy,
  onNewSession,
}: {
  gate: SafetyGateText;
  scenarios: Scenario[];
  form: RiskCheckForm;
  texts: SafetyTexts;
  privacy: PrivacyNotice;
  onNewSession: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [said, setSaid] = useState("");

  return (
    <>
      <LiveRegion>{said}</LiveRegion>
      {confirmed ? (
        <AfterGate
          gate={gate}
          scenarios={scenarios}
          form={form}
          texts={texts}
          privacy={privacy}
          onNewSession={onNewSession}
        />
      ) : (
        <SafetyGate
          gate={gate}
          onAnnounce={setSaid}
          onConfirm={() => {
            setSaid(gate.confirmed);
            setConfirmed(true);
          }}
        />
      )}
    </>
  );
}

/**
 * After the gate the mode decides, and it comes from `/api/status` only
 * (AD-12): not known yet shows nothing, a failed call is an error state, never
 * Demo Mode. Live mode is `LiveSession` (Story 5.2).
 */
function AfterGate({
  gate,
  scenarios,
  form,
  texts,
  privacy,
  onNewSession,
}: {
  gate: SafetyGateText;
  scenarios: Scenario[];
  form: RiskCheckForm;
  texts: SafetyTexts;
  privacy: PrivacyNotice;
  onNewSession: () => void;
}) {
  const mode = useRunModeResult();
  // The saw-off strip is pinned for the whole session, also while this loads.
  if (mode === undefined) return <SawOffStrip text={gate.strip} />;
  if (mode === "demo") {
    return (
      <DemoSession
        gate={gate}
        scenarios={scenarios}
        form={form}
        texts={texts}
        onNewSession={onNewSession}
      />
    );
  }
  if (mode === "live") {
    return (
      <LiveSession
        gate={gate}
        form={form}
        texts={texts}
        privacy={privacy}
        onNewSession={onNewSession}
      />
    );
  }
  return (
    <div className="flex flex-col">
      <SawOffStrip text={gate.strip} />
      <div
        data-testid="field-helper-session"
        className="mx-auto flex w-full max-w-page flex-col items-start gap-5 px-margin-mobile py-7 lg:px-6"
      >
        <h1 className="font-serif text-heading-1 text-ink">Felthjelper</h1>
        <p data-testid="status-error" className="max-w-reading text-body">
          Vi får ikke kontakt med tjenesten akkurat nå.
        </p>
        <Button onClick={() => window.location.reload()}>Prøv igjen</Button>
      </div>
    </div>
  );
}
