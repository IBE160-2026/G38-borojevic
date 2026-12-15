import type { Ref } from "react";

import { Button, ButtonLink, IconBadge, LiveRegion } from "@/components/ui";

import type { SafetyLine } from "./checkRun";

export const NO_MORE_ADVICE = "Ingen flere råd om denne fellingen.";
/** The course step on what to do when something goes wrong. */
export const HELP_HREF = "/kurs/step-nar-noe-gar-galt";
export const HELP_TEXT = "Les hva du gjør når noe går galt";

/**
 * Warning cards (UX-DR21, FR-14): one card per code above the answer, under a
 * count header. No close control: they stay for the session. Appears at once,
 * in an assertive region.
 */
export function WarningCards({ lines }: { lines: SafetyLine[] }) {
  if (lines.length === 0) return null;
  const count = lines.length;
  return (
    <section data-testid="warning-cards" className="flex flex-col gap-3">
      <LiveRegion politeness="assertive" visuallyHidden={false}>
        <div className="flex flex-col gap-3">
          <h2 className="text-label text-signal-text">
            {count} {count === 1 ? "advarsel" : "advarsler"} · står her hele
            økta
          </h2>
          <ul className="flex flex-col gap-3">
            {lines.map((line) => (
              <li
                key={line.code}
                data-code={line.code}
                className="flex gap-3 rounded-md border-2 border-signal bg-signal-tint p-4"
              >
                <IconBadge kind="warn" label="Advarsel" size={24} />
                <div className="flex flex-col gap-1">
                  <p className="text-title text-signal-text">{line.title}</p>
                  {line.body && (
                    <p className="text-body text-ink">{line.body}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </LiveRegion>
    </section>
  );
}

/** A cross over a small stump. The stump is drawn, so the cross has a name. */
function StopMark() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="72"
      height="72"
      role="img"
      aria-label="Kryss over trestubbe"
      className="shrink-0"
    >
      <circle cx="32" cy="32" r="22" className="fill-bark" />
      <circle
        cx="32"
        cy="32"
        r="14"
        fill="none"
        strokeWidth="2"
        className="stroke-bark-light"
      />
      <path
        d="M10 10l44 44M54 10L10 54"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-on-stop"
      />
    </svg>
  );
}

/**
 * S10 (UX-DR24, FR-13): the whole screen in stop red, replacing the answer at
 * once. Every referral in the order received, word for word from content, and
 * no input: only "Avslutt økta" and one help link. `headingRef` gets focus;
 * the referral below it is the assertive region (EXPERIENCE.md asks for both).
 */
export function HardStopScreen({
  lines,
  headingRef,
  onEnd,
}: {
  lines: SafetyLine[];
  headingRef?: Ref<HTMLHeadingElement>;
  onEnd: () => void;
}) {
  return (
    <div
      data-testid="hard-stop-screen"
      className="flex flex-1 flex-col bg-stop text-on-stop"
    >
      <div className="mx-auto flex w-full max-w-reading flex-col gap-6 px-margin-mobile py-7 wrap-break-word">
        {/* The heading gets focus and is read as such. It stays outside the
            assertive region, so «STOPP» is not read twice; the region says
            the referral. */}
        <div className="flex items-center gap-4">
          <StopMark />
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-16 text-display text-on-stop focus:outline-none"
          >
            STOPP
          </h1>
        </div>
        <LiveRegion politeness="assertive" visuallyHidden={false}>
          <div className="flex flex-col gap-6">
            <ul className="flex flex-col gap-6">
              {lines.map((line) => (
                <li
                  key={line.code}
                  data-code={line.code}
                  className="flex flex-col gap-2"
                >
                  <p className="font-serif text-display">{line.title}</p>
                  {line.body && <p className="text-alarm">{line.body}</p>}
                </li>
              ))}
            </ul>
            <p className="text-title">{NO_MORE_ADVICE}</p>
          </div>
        </LiveRegion>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={onEnd}
            className="bg-on-stop! text-stop! hover:bg-surface!"
          >
            Avslutt økta
          </Button>
          <ButtonLink
            href={HELP_HREF}
            variant="secondary"
            className="border-on-stop! text-on-stop! hover:bg-stop!"
          >
            {HELP_TEXT}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
