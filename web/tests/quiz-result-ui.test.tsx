import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Stump } from "@/components/stump";
import { StepFinishView } from "@/features/course/StepFinish";
import { QuizResult } from "@/features/quiz/QuizResult";
import type { Grade } from "@/lib/quiz";

// Story 3.4 (FR-7, FR-8, UX-DR5, UX-DR14): the result screen and the Stump's
// bark segments, knots and passed core.

const steps = [
  { id: "a", title: "Ett" },
  { id: "b", title: "To" },
  { id: "c", title: "Tre" },
];

function grade(missed: number[], stepOf = "b"): Grade {
  return {
    score: 20 - missed.length,
    total: 20,
    passed: 20 - missed.length >= 19,
    missed: missed.map((number) => ({
      questionId: `q${number}`,
      number,
      stepIds: [stepOf],
    })),
  };
}

const render = (g: Grade) =>
  renderToStaticMarkup(
    <QuizResult grade={g} steps={steps} onRetry={() => {}} onDone={() => {}} />,
  ).replaceAll("<!-- -->", "");

describe("QuizResult", () => {
  it("fail: score, verdict, rows, retry and the first ring to read", () => {
    const html = render(grade([5, 9, 12]));
    expect(html).toContain("17 av 20");
    expect(html).toContain("Ikke bestått. Kravet er 19 av 20.");
    expect(html).toContain("Ring 2 · To · Spørsmål 5");
    expect(html).toContain("Prøv igjen");
    expect(html).toContain("Ca. halvparten av spørsmålene byttes ut.");
    expect(html).toContain("Les ring 2 først");
    expect(html).not.toContain("Quiz bestått.");
  });

  it("fail: 'Les ring N først' is the lowest missed ring", () => {
    const g = grade([3, 4]);
    g.missed.push({ questionId: "q8", number: 8, stepIds: ["a"] });
    expect(render(g)).toContain("Les ring 1 først");
  });

  it("pass with a missed question: verdict, no certificate line, optional rows", () => {
    const html = render(grade([4]));
    expect(html).toContain("Quiz bestått.");
    expect(html).toContain(
      "Bestått quiz er ikke et kursbevis og ingen godkjenning.",
    );
    expect(html).toContain("Les igjen om du vil");
    expect(html).toContain("Tilbake til Innhold");
    expect(html).toMatch(/href="\/felthjelper"[^>]*>Gå til Felthjelperen</);
    expect(html).not.toContain("Ikke bestått");
    expect(html).not.toContain("Les ring");
  });

  it("20 of 20: no rows", () => {
    const html = render(grade([]));
    expect(html).toContain("Quiz bestått.");
    expect(html).not.toContain("Spørsmål");
  });

  it("a fail has no way to the Field Helper", () => {
    expect(render(grade([1, 2, 3]))).not.toContain("/felthjelper");
  });

  it("never uses the words the result copy must avoid", () => {
    for (const missed of [[], [4], [1, 2, 3]]) {
      const text = render(grade(missed)).replace(/<[^>]*>/g, " ");
      expect(text).not.toMatch(
        /!|Dessverre|Du feilet|\bklar|trygt|sertifikat/i,
      );
    }
  });
});

describe("Stump with an attempt", () => {
  const rings = ["done", "done", "done"] as const;
  const render = (props: Parameters<typeof Stump>[0]) =>
    renderToStaticMarkup(<Stump {...props} />);

  it("marks right and wrong bark segments and says so in words", () => {
    const segments = Array.from({ length: 20 }, (_, i) =>
      i < 3 ? ("wrong" as const) : ("right" as const),
    );
    const html = render({ rings, quiz: { status: "open", segments } });
    expect(html.match(/data-result="right"/g)).toHaveLength(17);
    expect(html.match(/data-result="wrong"/g)).toHaveLength(3);
    expect(html).toContain("17 av 20 svar var riktige.");
    expect(html).toContain('stroke-dasharray="3 2"');
  });

  it("draws one knot per ringed step and names the rings", () => {
    const html = render({ rings, knots: [2, 0, 2, 9] });
    expect(html.match(/data-part="knot"/g)).toHaveLength(2);
    expect(html).toContain("Knuter på ringene 1, 3.");
  });

  it("turns the core ochre with a tick when passed", () => {
    const html = render({ rings, quiz: { status: "open", passed: true } });
    expect(html).toContain('data-passed="true"');
    expect(html).toContain('data-part="tick"');
    expect(html).not.toContain('data-part="padlock"');
    expect(html).toContain("Quiz bestått.");
  });

  it("ignores an attempt on a locked bark", () => {
    const html = render({
      rings,
      quiz: { status: "locked", passed: true, segments: ["right"] },
    });
    expect(html).not.toContain('data-passed="true"');
    expect(html).not.toContain("svar var riktige");
    expect(html).toContain('data-part="padlock"');
  });

  it("is unchanged for Epic 2 callers", () => {
    const html = render({ rings, quiz: { status: "open" } });
    expect(html).not.toContain("data-result");
    expect(html).not.toContain('data-part="knot"');
    expect(html).toContain('data-part="padlock"');
  });
});

describe("StepFinishView from a result", () => {
  it("offers the way back to the result on a reread", () => {
    const html = renderToStaticMarkup(
      <StepFinishView status="done" isLast={false} fromResult />,
    );
    expect(html).toContain("Tilbake til resultatet");
    expect(html).not.toContain("Ferdig, tilbake til Innhold");
  });
});
