import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  AnswerView,
  ErrorView,
  WaitingBubble,
} from "@/features/field-helper/AnswerView";
import {
  buildRequest,
  ERROR_TEXT,
  fillText,
  safetyLines,
  UNKNOWN_CODE_BODY,
  UNKNOWN_CODE_TITLE,
} from "@/features/field-helper/checkRun";
import {
  diameterMissing,
  RiskCheckForm,
} from "@/features/field-helper/RiskCheckForm";
import { ScenarioChooser } from "@/features/field-helper/ScenarioChooser";
import { isCheckResponse, type CheckResponse } from "@/lib/api";
import {
  loadRiskCheckForm,
  loadSafetyTexts,
  loadScenarios,
} from "@/lib/content";

// Story 4.5 (FR-11, FR-12, AR17, AR23, AR25, UX-DR19): the request, the form
// markup and the answer states. No jsdom: render to a string.

const form = loadRiskCheckForm();
const texts = loadSafetyTexts();
const scenarios = loadScenarios();
const byNumber = (n: number) => scenarios.find((s) => s.number === n)!;
const noop = () => {};
const SESSION = "11111111-1111-4111-8111-111111111111";

const facts = {
  diameterCm: 45,
  diameterUncertain: null,
  sawRunning: null,
  powerLineInFallZone: null,
  hungUpTree: null,
  isOak: null,
  visiblyHollow: null,
  buildingOrRoadInFallZone: null,
  someonePresent: null,
};
const response: CheckResponse = {
  reply: "Svar fra maskinen.",
  questions: ["Hva er fluktveien?"],
  planRecap: ["Diameter 45 cm."],
  photoObservations: [],
  facts,
  warnings: ["DIAMETER_20_PLUS"],
  hardStops: [],
};

describe("content loaders", () => {
  it("loads all 15 scenarios by number", () => {
    expect(scenarios.map((s) => s.number)).toEqual(
      Array.from({ length: 15 }, (_, i) => i + 1),
    );
  });

  it("sends nothing but the fields the page needs", () => {
    expect(Object.keys(scenarios[0]).sort()).toEqual([
      "form",
      "id",
      "images",
      "number",
      "planText",
      "title",
    ]);
  });
});

describe("buildRequest", () => {
  it("sends the form as knownFacts, the plan text, and no images", () => {
    const scenario = byNumber(5);
    expect(buildRequest(SESSION, scenario)).toEqual({
      sessionId: SESSION,
      scenarioId: scenario.id,
      planText: scenario.planText,
      images: [],
      knownFacts: { diameterCm: 45 },
    });
  });

  it("sends an empty form as {}", () => {
    expect(buildRequest(SESSION, byNumber(9)).knownFacts).toEqual({});
  });
});

describe("safety texts", () => {
  it("fills {diameterCm} and nothing else", () => {
    expect(fillText("Stammen er {diameterCm} cm.", 80)).toBe(
      "Stammen er 80 cm.",
    );
  });

  it("takes text from content by code, and keeps a code without text", () => {
    const [line] = safetyLines(["DIAMETER_20_PLUS"], texts.warnings, 45);
    expect(line.body).toContain("45 cm");
    expect(safetyLines(["NOPE"], texts.hardStops, null)[0].code).toBe("NOPE");
  });

  it("gives a code without text the generic referral, never a bare code", () => {
    for (const code of ["NOPE", "constructor", "toString"]) {
      const [line] = safetyLines([code], texts.hardStops, null);
      expect(line.title).toBe(UNKNOWN_CODE_TITLE);
      expect(line.body).toBe(UNKNOWN_CODE_BODY);
    }
  });
});

describe("isCheckResponse", () => {
  const whole = {
    reply: "",
    questions: [],
    planRecap: [],
    photoObservations: [],
    facts: {},
    warnings: [],
    hardStops: [],
  };

  it("accepts a complete answer", () => {
    expect(isCheckResponse(whole)).toBe(true);
  });

  it("rejects a partial or malformed answer", () => {
    expect(isCheckResponse(null)).toBe(false);
    expect(isCheckResponse({ ...whole, facts: undefined })).toBe(false);
    expect(isCheckResponse({ ...whole, planRecap: "x" })).toBe(false);
    expect(isCheckResponse({ reply: "Hei" })).toBe(false);
  });
});

describe("ScenarioChooser", () => {
  it("lists every scenario as 'N · title'", () => {
    const html = renderToStaticMarkup(
      <ScenarioChooser scenarios={scenarios} onPick={noop} />,
    );
    for (const s of scenarios) expect(html).toContain(`${s.number} · `);
    expect(html.match(/<button/g)).toHaveLength(15);
  });
});

describe("RiskCheckForm", () => {
  const render = (n: number, editable = false) => {
    const scenario = byNumber(n);
    return renderToStaticMarkup(
      <RiskCheckForm
        content={form}
        form={scenario.form}
        scenario={scenario}
        editable={editable}
        onSend={noop}
      />,
    );
  };

  it("read-only is a description list with each question and its value", () => {
    const html = render(5);
    expect(html).toContain("<dl");
    expect(html).toContain("<dt");
    expect(html).toContain("45 cm");
    expect(html).toContain("Vet ikke");
    expect(html).not.toContain("<input");
  });

  it("shows the photo slot with a text alternative when there is no image", () => {
    const html = render(5);
    expect(html).toContain("Ingen bildefil for dette scenarioet.");
    expect(html).toContain("Bilde til testscenario 5");
  });

  it("keeps Send enabled for a scenario without diameter (read-only)", () => {
    expect(render(9)).not.toMatch(/<button[^>]*\sdisabled=""/);
    expect(render(9)).toContain("Ikke oppgitt");
  });

  it("editable mode uses radio groups and disables Send without diameter", () => {
    const html = render(9, true);
    expect(html).toContain("<fieldset");
    expect(html).toContain('type="radio"');
    expect(html).toContain("Mål stammen i brysthøyde først.");
    expect(html).toMatch(/<button[^>]*\sdisabled=""/);
    expect(diameterMissing({})).toBe(true);
    expect(diameterMissing({ diameterCm: 12 })).toBe(false);
  });
});

describe("answer states", () => {
  const view = (r: CheckResponse) =>
    renderToStaticMarkup(
      <AnswerView
        planText="Min plan"
        response={r}
        warned={r.warnings}
        texts={texts}
        demo
        onNewSession={noop}
      />,
    );

  it("shows the plan bubble, label, questions, recap and only two actions", () => {
    const html = view(response);
    expect(html).toContain("Min plan");
    expect(html).toContain("FELTHJELPER · EN MASKIN");
    expect(html).toContain("DEMO");
    expect(html).toContain("Tenk gjennom før du sager");
    expect(html).toContain("Slik forstår jeg planen din");
    expect(html).toContain("Svar fra maskinen.");
    expect(html).toContain('role="status"');
    expect(html).toContain("Diameter 20 cm eller mer");
    expect(html.match(/<button/g)).toHaveLength(2);
    expect(html).not.toContain("<input");
  });

  it("before the answer: only the polite region, empty and sr-only (#92)", () => {
    const html = renderToStaticMarkup(
      <AnswerView
        planText="Min plan"
        response={null}
        warned={[]}
        texts={texts}
        demo
        onNewSession={noop}
      />,
    );
    // The region is in the page before the reply is put into it.
    expect(html).toMatch(/<div role="status" aria-live="polite"[^>]*><\/div>/);
    expect(html).toContain('class="sr-only"');
    expect(html).not.toContain("answer-view");
    expect(html).not.toContain("Min plan");
    expect(html).not.toContain("<button");
  });

  it("waiting, slow and error show the right text", () => {
    const waiting = renderToStaticMarkup(
      <WaitingBubble slow={false} onRetry={noop} />,
    );
    expect(waiting).toContain("Felthjelperen leser bildene");
    expect(waiting).toContain("motion-safe:animate-pulse");
    expect(waiting).not.toContain("Prøv igjen");
    const slow = renderToStaticMarkup(<WaitingBubble slow onRetry={noop} />);
    expect(slow).toContain("Dette tar lengre tid enn vanlig.");
    expect(slow).toContain("Prøv igjen");
    const error = renderToStaticMarkup(
      <ErrorView onRetry={noop} onEnd={noop} />,
    );
    expect(error).toContain("Avslutt økta");
    expect(error).toContain(ERROR_TEXT);
    expect(error).toContain("Prøv igjen");
  });
});
