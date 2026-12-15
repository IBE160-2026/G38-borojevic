import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FieldHelperNavLinkView } from "@/components/layout/FieldHelperNavLink";
import {
  baseNavItems,
  withFieldHelperItem,
  withQuizItem,
} from "@/components/layout/nav";
import { Stump } from "@/components/stump";
import { ContentsListView } from "@/features/course/ContentsList";
import { FieldHelperLock } from "@/features/field-helper/FieldHelperLock";
import {
  HOLD_MS,
  holdProgress,
  releaseOutcome,
  TAP_MS,
} from "@/features/field-helper/hold";
import { SafetyGate } from "@/features/field-helper/SafetyGate";
import { SawOffStripView } from "@/features/field-helper/SawOffStrip";
import { newSessionId } from "@/features/field-helper/session";
import { ContentError, loadSafetyGate } from "@/lib/content";
import { safetyGateSchema } from "@/lib/content/schemas";
import { emptyProgress, type Progress } from "@/lib/progress";

// Story 4.4 (FR-9, FR-10, UX-DR15 to 18): the hold maths, the gate text and the
// markup of the lock state, the gate and the strip. No jsdom: render to a string.

const passed: Progress = { ...emptyProgress, quizPassedAt: "2026-12-15" };
const gate = loadSafetyGate();
const steps = ["step-a", "step-b", "step-c"];

describe("holdProgress", () => {
  it("is elapsed over 2000 ms, never above 1", () => {
    expect(HOLD_MS).toBe(2000);
    expect(holdProgress(0)).toBe(0);
    expect(holdProgress(1000)).toBe(0.5);
    expect(holdProgress(2000)).toBe(1);
    expect(holdProgress(5000)).toBe(1);
  });

  it("is 0 for a negative or broken time", () => {
    expect(holdProgress(-5)).toBe(0);
    expect(holdProgress(Number.NaN)).toBe(0);
  });
});

describe("releaseOutcome", () => {
  it("confirms only a full hold", () => {
    expect(releaseOutcome(HOLD_MS)).toBe("confirm");
    expect(releaseOutcome(HOLD_MS - 1)).toBe("cancel");
    expect(releaseOutcome(1000)).toBe("cancel");
  });

  it("calls a press under 400 ms a tap", () => {
    expect(releaseOutcome(0)).toBe("tap");
    expect(releaseOutcome(TAP_MS - 1)).toBe("tap");
    expect(releaseOutcome(TAP_MS)).toBe("cancel");
  });
});

describe("newSessionId", () => {
  it("is a UUID, and a new one each time", () => {
    const a = newSessionId();
    expect(a).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    expect(newSessionId()).not.toBe(a);
  });
});

describe("loadSafetyGate", () => {
  it("has the FR-10 headline and lines, and no forbidden wording", () => {
    expect(gate.headline).toBe("SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.");
    expect(gate.lines).toContain(
      "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar.",
    );
    expect(gate.lines.some((line) => /sertifiserer ingen/.test(line))).toBe(
      true,
    );
    const all = JSON.stringify(gate).toLowerCase();
    expect(all).not.toMatch(/godkjen|sertifikat/);
  });

  it("stops the build when a FR-10 line or the headline is missing", () => {
    const raw = JSON.parse(
      readFileSync(
        fileURLToPath(
          new URL("../../content/safety/safety-gate.json", import.meta.url),
        ),
        "utf8",
      ),
    );
    expect(
      safetyGateSchema.safeParse({
        ...raw,
        lines: [raw.lines[0], "Noe annet."],
      }).success,
    ).toBe(false);
    expect(
      safetyGateSchema.safeParse({ ...raw, headline: "Slå av sagen." }).success,
    ).toBe(false);
    expect(safetyGateSchema.safeParse({ ...raw, extra: 1 }).success).toBe(
      false,
    );
  });

  it("throws a ContentError for a missing file", () => {
    expect(() => loadSafetyGate("/finnes/ikke")).toThrow(ContentError);
  });
});

describe("SafetyGate", () => {
  const html = renderToStaticMarkup(
    <SafetyGate gate={gate} onConfirm={() => {}} onAnnounce={() => {}} />,
  );

  it("reads headline, lines, the ring and the way out, in that order", () => {
    const at = (text: string) => html.indexOf(text);
    expect(at(gate.headline)).toBeGreaterThan(-1);
    expect(at(gate.headline)).toBeLessThan(at(gate.lines[0]));
    expect(at(gate.lines[0])).toBeLessThan(at(gate.lines[1]));
    expect(at(gate.lines[1])).toBeLessThan(at('data-testid="hold-ring"'));
    expect(at('data-testid="hold-ring"')).toBeLessThan(at(gate.leave));
  });

  it("has no checkbox, and the ring is a button named Hold inne", () => {
    expect(html).not.toMatch(/type="checkbox"|role="checkbox"/);
    expect(html).toMatch(
      /<button type="button" data-testid="hold-ring"[^>]*>[\s\S]*Hold inne<\/span><\/button>/,
    );
  });

  it("leaves to the course", () => {
    expect(html).toMatch(
      /<a [^>]*href="\/kurs"[^>]*>Ikke nå · tilbake til kurset/,
    );
  });
});

describe("SawOffStrip", () => {
  it("says the saw must be off, with no button to close it", () => {
    const html = renderToStaticMarkup(<SawOffStripView text={gate.strip} />);
    expect(html).toContain("Motorsagen skal være AV · hele økta");
    expect(html).not.toMatch(/<button|<a /);
  });
});

describe("FieldHelperLock", () => {
  const render = (progress: Progress, mode: "demo" | "live" | null) =>
    renderToStaticMarkup(
      <FieldHelperLock progress={progress} stepIds={steps} mode={mode} />,
    );

  it("offers the next ring", () => {
    const html = render(
      { ...emptyProgress, completedStepIds: ["step-a"] },
      null,
    );
    expect(html).toContain("Felthjelperen åpner når du har bestått quizen.");
    expect(html).toMatch(/href="\/kurs\/step-b"[^>]*>Fortsett: ring 2</);
    expect(html).not.toContain("Demo Mode");
  });

  it("offers the Quiz when every ring is done", () => {
    const html = render({ ...emptyProgress, completedStepIds: steps }, "live");
    expect(html).toMatch(/href="\/quiz"[^>]*>Ta quizen</);
    expect(html).not.toContain("Fortsett:");
    expect(html).not.toContain("Demo Mode");
  });

  it("has the meta line in Demo Mode only", () => {
    expect(render(emptyProgress, "demo")).toContain(
      "Felthjelperen kjører i Demo Mode når den er åpnet.",
    );
    expect(render(emptyProgress, null)).not.toContain("Demo Mode");
  });
});

describe("the core and the links that lead to the Field Helper", () => {
  const stump = (status: "locked" | "open") =>
    renderToStaticMarkup(<Stump rings={["done"]} fieldHelper={{ status }} />);

  it("an open Field Helper makes the core ochre with a tick", () => {
    const html = stump("open");
    expect(html).toContain("Felthjelper åpen.");
    expect(html).toMatch(/data-part="core"[^>]*data-passed="true"/);
    expect(html).toContain('data-part="tick"');
    expect(html).not.toContain("Felthjelper låst.");
  });

  it("a locked one keeps the padlock", () => {
    const html = stump("locked");
    expect(html).toContain("Felthjelper låst.");
    expect(html).toContain('data-part="padlock"');
  });

  it("the nav item follows the Field Helper, after Quiz", () => {
    const items = withFieldHelperItem(withQuizItem(baseNavItems, ["a"]));
    expect(items.map((item) => item.label)).toEqual([
      "Kurs",
      "Quiz",
      "Felthjelper",
      "Kilder",
      "Om innholdet",
    ]);
    expect(items[2]).toMatchObject({ href: "/felthjelper", fieldHelper: true });
  });

  const nav = (progress: Progress | null) =>
    renderToStaticMarkup(
      <FieldHelperNavLinkView
        label="Felthjelper"
        href="/felthjelper"
        progress={progress}
      />,
    );

  it("the nav link has a padlock while locked, and none once passed", () => {
    expect(nav(emptyProgress)).toContain('aria-label="låst"');
    expect(nav(passed)).not.toContain("låst");
    expect(nav(null)).not.toContain("låst");
    expect(nav(emptyProgress)).toContain('href="/felthjelper"');
  });

  const list = (progress: Progress | null) =>
    renderToStaticMarkup(
      <ContentsListView
        steps={[{ id: "step-a", title: "A" }]}
        progress={progress}
        noteFor={null}
      />,
    );

  it("the last Contents row leads to /felthjelper", () => {
    expect(list(emptyProgress)).toMatch(
      /href="\/felthjelper"[\s\S]*Kjernen: felthjelperen[\s\S]*Låst/,
    );
    expect(list(passed)).toMatch(
      /href="\/felthjelper"[\s\S]*Kjernen: felthjelperen[\s\S]*åpen/,
    );
    expect(list(null)).not.toContain('href="/felthjelper"');
  });
});
