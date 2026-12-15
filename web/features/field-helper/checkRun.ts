import type { CheckRequest, CheckResponse, ScenarioFacts } from "@/lib/api";
import type {
  Scenario,
  SafetyTexts,
  ScenarioForm,
} from "@/lib/content/schemas";

/** "Dette tar lengre tid enn vanlig." shows at 30 s; the call is aborted at 55 s. */
export const SLOW_MS = 30_000;
export const ABORT_MS = 55_000;

export const WAITING_TEXT = "Felthjelperen leser bildene …";
export const SLOW_TEXT = "Dette tar lengre tid enn vanlig.";
export const ERROR_TEXT = "Felthjelperen svarte ikke. Ingen bilder er lagret.";

/** Where one check stands. `answer` is only ever a complete api response. */
export type CheckState =
  | { phase: "idle" }
  | { phase: "waiting"; slow: boolean }
  | { phase: "answer"; response: CheckResponse }
  | { phase: "error" };

/**
 * The Demo Mode request (AR17): the scenario's form as `knownFacts`, its plan
 * text, and no images (a photo is sent from Story 5.2 only).
 */
export function buildRequest(
  sessionId: string,
  scenario: Scenario,
): CheckRequest {
  return {
    sessionId,
    scenarioId: scenario.id,
    planText: scenario.planText,
    images: [],
    knownFacts: scenario.form as ScenarioFacts,
  };
}

/**
 * The live request (AR17): the form answers as `knownFacts`, no scenario, the
 * plan text and at most the one re-encoded photo.
 */
export function buildLiveRequest(
  sessionId: string,
  form: ScenarioForm,
  planText: string,
  photoBase64: string | null,
): CheckRequest {
  return {
    sessionId,
    scenarioId: null,
    planText,
    images: photoBase64 === null ? [] : [{ dataBase64: photoBase64 }],
    knownFacts: form as ScenarioFacts,
  };
}

/**
 * The session's Warning codes (FR-14): everything shown so far stays, new codes
 * are added after it. A later answer with fewer codes removes nothing.
 */
export function mergeCodes(
  prev: readonly string[],
  next: readonly string[],
): string[] {
  return [...prev, ...next.filter((code) => !prev.includes(code))].filter(
    (code, index, all) => all.indexOf(code) === index,
  );
}

/** Fills the one placeholder safety texts may hold, `{diameterCm}`. */
export function fillText(body: string, diameterCm: number | null): string {
  return body.replaceAll(
    "{diameterCm}",
    diameterCm === null ? "ukjent" : String(diameterCm),
  );
}

/** Shown for a code with no content text, so a stop is never an unexplained code. */
export const UNKNOWN_CODE_TITLE = "Situasjonen krever en fagperson";
export const UNKNOWN_CODE_BODY =
  "Ikke fell selv. Kontakt en profesjonell fellingsutfører eller arborist.";

export type SafetyLine = { code: string; title: string; body: string };

/**
 * Hard Stop or Warning texts by code, from content and never from the answer.
 * A code without a text still shows, by its code, so a stop is never hidden.
 */
export function safetyLines(
  codes: readonly string[],
  texts: SafetyTexts["hardStops"] | SafetyTexts["warnings"],
  diameterCm: number | null,
): SafetyLine[] {
  return codes.map((code) => {
    const text = Object.hasOwn(texts, code) ? texts[code] : undefined;
    return text
      ? {
          code,
          title: fillText(text.title, diameterCm),
          body: fillText(text.body, diameterCm),
        }
      : { code, title: UNKNOWN_CODE_TITLE, body: UNKNOWN_CODE_BODY };
  });
}

/** One check call; `checkField` in the app, a fake in tests. */
export type CheckCall = (
  request: CheckRequest,
  signal: AbortSignal,
) => Promise<CheckResponse>;

/**
 * Runs one check at a time (AR23, AR25), without React so it can be tested.
 * `start` aborts the run before it (so "Prøv igjen" never leaves the first
 * request open), shows the slow notice at SLOW_MS and aborts at ABORT_MS.
 * A run that was replaced or stopped has no say any more.
 */
export function createCheckRunner(
  check: CheckCall,
  update: (next: (now: CheckState) => CheckState) => void,
  onAnswer: (response: CheckResponse) => void,
): { start: (request: CheckRequest) => void; stop: () => void } {
  let current: {
    controller: AbortController;
    timers: ReturnType<typeof setTimeout>[];
  } | null = null;

  const stop = () => {
    const run = current;
    current = null;
    if (!run) return;
    run.timers.forEach(clearTimeout);
    run.controller.abort();
  };

  const start = (request: CheckRequest) => {
    stop();
    const controller = new AbortController();
    const run = {
      controller,
      timers: [
        setTimeout(
          () =>
            update((now) =>
              now.phase === "waiting" ? { phase: "waiting", slow: true } : now,
            ),
          SLOW_MS,
        ),
        setTimeout(() => controller.abort(), ABORT_MS),
      ],
    };
    current = run;
    update(() => ({ phase: "waiting", slow: false }));

    const finish = (next: CheckState) => {
      if (current !== run) return;
      current = null;
      run.timers.forEach(clearTimeout);
      if (next.phase === "answer") onAnswer(next.response);
      update(() => next);
    };
    check(request, controller.signal).then(
      (response) => finish({ phase: "answer", response }),
      () => finish({ phase: "error" }),
    );
  };

  return { start, stop };
}
