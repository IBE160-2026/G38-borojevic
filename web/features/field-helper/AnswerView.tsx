import { LiveRegion, Button } from "@/components/ui";
import type { CheckResponse } from "@/lib/api";
import type { SafetyTexts } from "@/lib/content/schemas";

import { ERROR_TEXT, SLOW_TEXT, WAITING_TEXT, safetyLines } from "./checkRun";

/** The user's plan text, right-aligned like a sent message (S9). */
export function PlanBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p
        data-testid="plan-bubble"
        className="max-w-reading rounded-md bg-path-sand px-4 py-3 text-body text-ink"
      >
        {text.trim() || "Ingen plan skrevet."}
      </p>
    </div>
  );
}

/** "Felthjelperen leser bildene …" with a quiet pulse that stops under reduced motion. */
export function WaitingBubble({
  slow,
  onRetry,
}: {
  slow: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="waiting-bubble"
        className="flex max-w-reading items-center gap-3 rounded-md bg-surface px-4 py-3 text-body text-ink"
      >
        <span>{WAITING_TEXT}</span>
        <span
          aria-hidden="true"
          className="flex gap-1 motion-safe:animate-pulse"
        >
          <span className="size-2 rounded-full bg-ink-secondary" />
          <span className="size-2 rounded-full bg-ink-secondary" />
          <span className="size-2 rounded-full bg-ink-secondary" />
        </span>
      </div>
      <LiveRegion>{slow ? SLOW_TEXT : WAITING_TEXT}</LiveRegion>
      {slow && (
        <div className="flex flex-col items-start gap-3">
          <p data-testid="slow-notice" className="text-body text-ink">
            {SLOW_TEXT}
          </p>
          <Button variant="secondary" onClick={onRetry}>
            Prøv igjen
          </Button>
        </div>
      )}
    </div>
  );
}

/** Any api error or a timeout: this text and "Prøv igjen", never AI text. */
export function ErrorView({
  onRetry,
  onEnd,
}: {
  onRetry: () => void;
  onEnd: () => void;
}) {
  return (
    <div data-testid="check-error" className="flex flex-col items-start gap-3">
      <LiveRegion politeness="assertive" visuallyHidden={false}>
        <p className="text-body text-ink">{ERROR_TEXT}</p>
      </LiveRegion>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onRetry}>Prøv igjen</Button>
        <Button variant="secondary" onClick={onEnd}>
          Avslutt økta
        </Button>
      </div>
    </div>
  );
}

function SafetyBox({
  lines,
  kind,
}: {
  lines: ReturnType<typeof safetyLines>;
  kind: "hard-stop" | "warning";
}) {
  if (lines.length === 0) return null;
  const stop = kind === "hard-stop";
  return (
    <div
      role="alert"
      data-testid={stop ? "interim-hard-stops" : "interim-warnings"}
      className={
        stop
          ? "flex flex-col gap-3 rounded-md bg-stop p-4 text-on-stop"
          : "flex flex-col gap-3 rounded-md border-2 border-signal bg-signal-tint p-4 text-ink"
      }
    >
      <p className="text-label">
        {stop
          ? "STOPP"
          : `! ${lines.length} advarsel${lines.length > 1 ? "er" : ""}`}
      </p>
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line.code} data-code={line.code}>
            <p className="text-title">{line.title}</p>
            {line.body && <p className="text-body">{line.body}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * S9 (FR-12, UX-DR22/23): the plan bubble, then the one answer. A Hard Stop
 * shows its texts from content and no answer text at all. Warnings and Hard
 * Stops here are the plain interim list; Story 4.6 gives them their design.
 * No input field: the only actions end the session.
 */
export function AnswerView({
  planText,
  response,
  texts,
  demo,
  onNewSession,
}: {
  planText: string;
  response: CheckResponse;
  texts: SafetyTexts;
  demo: boolean;
  onNewSession: () => void;
}) {
  const diameter = response.facts.diameterCm ?? null;
  const stops = safetyLines(response.hardStops, texts.hardStops, diameter);
  const warnings = safetyLines(response.warnings, texts.warnings, diameter);
  const stopped = stops.length > 0;

  return (
    <div data-testid="answer-view" className="flex flex-col gap-5">
      <PlanBubble text={planText} />
      {stopped ? (
        <SafetyBox lines={stops} kind="hard-stop" />
      ) : (
        <>
          <SafetyBox lines={warnings} kind="warning" />
          <LiveRegion visuallyHidden={false}>
            <div className="flex flex-col gap-5">
              <div
                data-testid="answer-bubble"
                className="flex max-w-reading flex-col gap-2 rounded-md bg-surface px-4 py-3"
              >
                <p className="text-meta text-ink-secondary">
                  FELTHJELPER · EN MASKIN{demo ? " · DEMO" : ""}
                </p>
                <p className="text-body text-ink">{response.reply}</p>
              </div>
              {response.questions.length > 0 && (
                <section aria-labelledby="think-heading">
                  <h2
                    id="think-heading"
                    className="font-serif text-heading-2 text-ink"
                  >
                    Tenk gjennom før du sager
                  </h2>
                  <ul className="mt-2 list-disc pl-6 text-body text-ink">
                    {response.questions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </section>
              )}
              <section
                aria-labelledby="recap-heading"
                data-testid="plan-recap"
                className="rounded-md border-2 border-ink p-4"
              >
                <h2
                  id="recap-heading"
                  className="font-serif text-heading-2 text-ink"
                >
                  Slik forstår jeg planen din
                </h2>
                <ul className="mt-2 list-disc pl-6 text-body text-ink">
                  {response.planRecap.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <p className="mt-3 text-meta text-ink-secondary">
                  Stemmer ikke dette? Start en ny økt og rett svarene.
                </p>
              </section>
            </div>
          </LiveRegion>
        </>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onNewSession}>Ny økt</Button>
        <Button variant="secondary" onClick={onNewSession}>
          Avslutt økta
        </Button>
      </div>
    </div>
  );
}
