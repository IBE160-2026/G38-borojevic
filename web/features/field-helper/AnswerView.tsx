import { LiveRegion, Button } from "@/components/ui";
import type { CheckResponse } from "@/lib/api";
import type { SafetyTexts } from "@/lib/content/schemas";

import { ERROR_TEXT, SLOW_TEXT, WAITING_TEXT, safetyLines } from "./checkRun";
import { WarningCards } from "./SafetyScreens";

/** The user's plan text, right-aligned like a sent message (S9). */
export function PlanBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p
        data-testid="plan-bubble"
        className="max-w-reading rounded-lg bg-meadow px-4 py-3 text-body text-ink"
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
        className="flex max-w-reading items-center gap-3 rounded-lg border border-bark-light bg-surface px-4 py-3 text-body text-ink"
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

/**
 * S9 (FR-12, UX-DR22/23): the plan bubble, Warning cards for the session's
 * Warning codes, then the one answer. A Hard Stop never gets here: it is S10
 * (`HardStopScreen`). No input field: the only actions end the session.
 *
 * The session renders this from its start with `response` null. The polite
 * region is then already in the page, empty, and the reply is a change to it:
 * a region added together with its text is often not read. Until the answer
 * comes the wrapper is sr-only, so it takes no room in the column.
 */
export function AnswerView({
  planText,
  response,
  warned,
  texts,
  demo,
  onNewSession,
}: {
  planText: string;
  /** Null until the answer comes: only the empty polite region is rendered. */
  response: CheckResponse | null;
  /** Union of the session's Warning codes, this answer's included. */
  warned: string[];
  texts: SafetyTexts;
  demo: boolean;
  onNewSession: () => void;
}) {
  // A Hard Stop is S10, never an answer: no AI text is shown next to a stop.
  if (response && response.hardStops.length > 0) return null;
  const warnings = response
    ? safetyLines(warned, texts.warnings, response.facts.diameterCm ?? null)
    : [];

  // Every child keeps its place, so the region stays the same DOM node when
  // the answer comes.
  return (
    <div
      data-testid={response ? "answer-view" : undefined}
      className={response ? "flex flex-col gap-5" : "sr-only"}
    >
      {response && <PlanBubble text={planText} />}
      {response && <WarningCards lines={warnings} />}
      <LiveRegion visuallyHidden={false}>
        {response && <Reply response={response} demo={demo} />}
      </LiveRegion>
      {response && (
        <div className="flex flex-wrap gap-3">
          <Button onClick={onNewSession}>Ny økt</Button>
          <Button variant="secondary" onClick={onNewSession}>
            Avslutt økta
          </Button>
        </div>
      )}
    </div>
  );
}

/** The reply, the questions to think through and the plan recap. */
function Reply({ response, demo }: { response: CheckResponse; demo: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <div
        data-testid="answer-bubble"
        className="flex max-w-reading flex-col gap-2 rounded-lg border border-bark-light bg-surface px-4 py-3"
      >
        <p className="text-meta text-ink-secondary">
          FELTHJELPER · EN MASKIN{demo ? " · DEMO" : ""}
        </p>
        <p className="text-body text-ink">{response.reply}</p>
      </div>
      {response.questions.length > 0 && (
        <section aria-labelledby="think-heading">
          <h2 id="think-heading" className="font-serif text-heading-2 text-ink">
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
        className="rounded-md border-2 border-ink bg-path-sand p-4"
      >
        <h2 id="recap-heading" className="font-serif text-heading-2 text-ink">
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
  );
}
