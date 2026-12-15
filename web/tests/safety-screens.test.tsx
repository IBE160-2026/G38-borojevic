import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AnswerView } from "@/features/field-helper/AnswerView";
import { mergeCodes, safetyLines } from "@/features/field-helper/checkRun";
import {
  HELP_HREF,
  HardStopScreen,
  NO_MORE_ADVICE,
  WarningCards,
} from "@/features/field-helper/SafetyScreens";
import type { CheckResponse } from "@/lib/api";
import { loadSafetyTexts } from "@/lib/content";

// Story 4.6 (FR-13, FR-14, UX-DR21, UX-DR24, DR3): Warning cards, the Hard
// Stop screen, the union of Warning codes and the wording of the content.

const texts = loadSafetyTexts();
const noop = () => {};

const response: CheckResponse = {
  reply: "Svar fra maskinen.",
  questions: [],
  planRecap: ["Diameter 45 cm."],
  photoObservations: [],
  facts: { diameterCm: 45 },
  warnings: ["DIAMETER_20_PLUS", "BUILDING_OR_ROAD_IN_FALL_ZONE"],
  hardStops: [],
};

const cards = (codes: string[], diameter: number | null = 45) =>
  renderToStaticMarkup(
    <WarningCards lines={safetyLines(codes, texts.warnings, diameter)} />,
  );

describe("mergeCodes", () => {
  it("keeps earlier codes when a later answer has fewer", () => {
    expect(mergeCodes(["A", "B"], ["B"])).toEqual(["A", "B"]);
    expect(mergeCodes(["A", "B"], [])).toEqual(["A", "B"]);
  });

  it("adds new codes after the old ones, once each", () => {
    expect(mergeCodes(["A"], ["B", "A", "B"])).toEqual(["A", "B"]);
    expect(mergeCodes([], ["A"])).toEqual(["A"]);
  });
});

describe("WarningCards", () => {
  it("shows the count header and one card per code with title and reason", () => {
    const html = cards(response.warnings);
    expect(html).toContain("2 advarsler · står her hele økta");
    expect(html.match(/<li /g)).toHaveLength(2);
    expect(html).toContain(texts.warnings.BUILDING_OR_ROAD_IN_FALL_ZONE.title);
    expect(html).toContain("Treet på 45 cm");
  });

  it("has a text alternative, an assertive region and no close control", () => {
    const html = cards(response.warnings);
    expect(html).toContain('aria-label="Advarsel"');
    expect(html).toContain('role="alert"');
    expect(html).not.toContain("<button");
  });

  it("gives a code without text the generic text, and nothing for no codes", () => {
    expect(cards(["NOPE"])).toContain("Situasjonen krever en fagperson");
    expect(cards([])).toBe("");
  });

  it("stacks above the answer text", () => {
    const html = renderToStaticMarkup(
      <AnswerView
        planText="Plan"
        response={response}
        warned={["OLD_ONE", ...response.warnings]}
        texts={texts}
        demo
        onNewSession={noop}
      />,
    );
    expect(html.indexOf("advarsler · står her hele økta")).toBeLessThan(
      html.indexOf("Svar fra maskinen."),
    );
    expect(html).toContain("3 advarsler");
  });
});

describe("HardStopScreen", () => {
  const screen = (codes: string[]) =>
    renderToStaticMarkup(
      <HardStopScreen
        lines={safetyLines(codes, texts.hardStops, 80)}
        onEnd={noop}
      />,
    );

  it("shows STOPP, the situation and the referral word for word", () => {
    const html = screen(["POWER_LINE"]);
    expect(html).toContain("STOPP");
    expect(html).toContain(texts.hardStops.POWER_LINE.title);
    expect(html).toContain(texts.hardStops.POWER_LINE.body);
    expect(html).toContain(NO_MORE_ADVICE);
    expect(html).toContain('aria-label="Kryss over trestubbe"');
    expect(html).toContain('role="alert"');
  });

  it("keeps the focused heading out of the assertive region (#92)", () => {
    const html = screen(["POWER_LINE"]);
    const alert = html.slice(html.indexOf('role="alert"'));
    // «STOPP» is read once, as the focused heading; the region is the referral.
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf('role="alert"'));
    expect(alert).not.toContain("<h1");
    expect(alert).not.toContain("Kryss over trestubbe");
    expect(alert).toContain(texts.hardStops.POWER_LINE.body);
    expect(alert).toContain(NO_MORE_ADVICE);
  });

  it("shows every stop in the order received", () => {
    const html = screen(["HUNG_UP_TREE", "POWER_LINE"]);
    const hung = html.indexOf(texts.hardStops.HUNG_UP_TREE.body);
    const power = html.indexOf(texts.hardStops.POWER_LINE.body);
    expect(hung).toBeGreaterThan(-1);
    expect(hung).toBeLessThan(power);
  });

  it("gives a stop code without text the generic referral", () => {
    const html = screen(["NOPE"]);
    expect(html).toContain("Situasjonen krever en fagperson");
    expect(html).toContain("Kontakt en profesjonell fellingsutfører");
  });

  it("AnswerView shows nothing at all when the answer holds a Hard Stop", () => {
    const html = renderToStaticMarkup(
      <AnswerView
        planText="Plan"
        response={{ ...response, hardStops: ["POWER_LINE"] }}
        warned={response.warnings}
        texts={texts}
        demo
        onNewSession={noop}
      />,
    );
    expect(html).toBe("");
  });

  it("the phone keyboard resizes the layout, so the sticky strip stays visible", () => {
    const layout = readFileSync(
      fileURLToPath(new URL("../app/layout.tsx", import.meta.url)),
      "utf-8",
    );
    expect(layout).toContain('interactiveWidget: "resizes-content"');
  });

  it("has no input, one button and one help link", () => {
    const html = screen(["DIAMETER_OVER_70"]);
    expect(html).toContain("Stammen er 80 cm.");
    expect(html).not.toMatch(/<(input|textarea|select)/);
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain("Avslutt økta");
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain(`href="${HELP_HREF}"`);
  });
});

describe("content wording (DR3)", () => {
  const all = [
    ...Object.values(texts.hardStops),
    ...Object.values(texts.warnings),
  ].flatMap((text) => [text.title, text.body]);

  it("never hedges with 'kanskje'", () => {
    for (const text of all) expect(text.toLowerCase()).not.toContain("kanskje");
  });

  it("never words the 20 and 70 cm limits as law", () => {
    const law = /\b(forbudt|påbudt|ulovlig|lovpålagt|loven|skal ikke felle)\b/i;
    for (const text of all) expect(text).not.toMatch(law);
  });
});
