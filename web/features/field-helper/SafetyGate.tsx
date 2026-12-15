import Link from "next/link";

import type { SafetyGate as SafetyGateText } from "@/lib/content/schemas";

import { HoldRing } from "./HoldRing";

/**
 * S7, the Safety Gate (FR-10, UX-DR16): a signal band with the alarm headline,
 * the FR-10 lines, the Hold-ring and a way out. Blocking: there is no checkbox
 * and nothing but a completed hold starts the session. The words come from
 * content/safety/safety-gate.json.
 */
export function SafetyGate({
  gate,
  onConfirm,
  onAnnounce,
}: {
  gate: SafetyGateText;
  onConfirm: () => void;
  onAnnounce: (text: string) => void;
}) {
  return (
    <section
      data-testid="safety-gate"
      aria-labelledby="safety-gate-headline"
      className="flex flex-col"
    >
      <h1 className="sr-only">Felthjelper</h1>
      <div className="w-full bg-signal px-margin-mobile py-7 text-surface lg:px-6">
        <h2
          id="safety-gate-headline"
          className="mx-auto w-full max-w-page text-alarm wrap-break-word"
        >
          {gate.headline}
        </h2>
      </div>
      <div className="mx-auto flex w-full max-w-page flex-col items-start gap-6 px-margin-mobile py-7 lg:px-6">
        <div className="flex max-w-reading flex-col gap-3">
          {gate.lines.map((line) => (
            <p key={line} className="text-body text-ink">
              {line}
            </p>
          ))}
        </div>
        <div className="flex w-full flex-col items-center gap-5">
          <HoldRing
            label={gate.holdLabel}
            hint={gate.holdHint}
            halfway={gate.halfway}
            onConfirm={onConfirm}
            onAnnounce={onAnnounce}
          />
          <Link
            href="/kurs"
            className="inline-flex min-h-tap-min items-center px-3 text-label text-ink underline"
          >
            {gate.leave}
          </Link>
        </div>
      </div>
    </section>
  );
}
