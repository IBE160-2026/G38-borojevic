"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { LiveRegion } from "@/components/ui";
import { useRunMode } from "@/lib/api/mode";
import type { SafetyGate as SafetyGateText } from "@/lib/content/schemas";
import { fieldHelperUnlocked, useProgress } from "@/lib/progress";

import { FieldHelperLock } from "./FieldHelperLock";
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
}: {
  /** Course step ids in `order`. */
  stepIds: string[];
  gate: SafetyGateText;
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
  return <Session key={sessionId ?? "new"} gate={gate} />;
}

/** One Field Helper session. `confirmed` lives here and nowhere else. */
function Session({ gate }: { gate: SafetyGateText }) {
  const [confirmed, setConfirmed] = useState(false);
  const [said, setSaid] = useState("");

  return (
    <>
      <LiveRegion>{said}</LiveRegion>
      {confirmed ? (
        <SessionStarted gate={gate} />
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
 * The session after the gate: the saw-off strip first, pinned. The risk form
 * and the answer come in Stories 4.5 and 4.6.
 */
function SessionStarted({ gate }: { gate: SafetyGateText }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // The ring that was held is gone: move focus to where the session starts.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div data-testid="field-helper-session" className="flex flex-col">
      <SawOffStrip text={gate.strip} />
      <div className="mx-auto flex w-full max-w-page flex-col gap-5 px-margin-mobile py-7 wrap-break-word lg:px-6">
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-serif text-heading-1 text-ink focus:outline-none"
        >
          Felthjelper
        </h1>
        <p className="max-w-reading text-body text-ink">Økta er startet.</p>
      </div>
    </div>
  );
}
