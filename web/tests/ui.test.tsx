import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  Illustration,
  KeyValue,
  LockState,
  SourceLink,
} from "@/components/content";
import { BackLink } from "@/components/layout/BackLink";
import { baseNavItems } from "@/components/layout/nav";
import { ContentsListView } from "@/features/course/ContentsList";
import { CourseStep } from "@/features/course/CourseStep";
import { finishHref, StepFinishView } from "@/features/course/StepFinish";
import { StepGateView } from "@/features/course/StepGate";
import type { CourseStep as CourseStepData } from "@/lib/content/schemas";
import { emptyProgress, type Progress } from "@/lib/progress";
import { TopNav } from "@/components/layout/TopNav";
import {
  Button,
  ButtonLink,
  IconBadge,
  LiveRegion,
  Notice,
} from "@/components/ui";

// Story 1.3 (UX-DR2, 3, 20, 33): the shared UI primitives render the markup
// later stories rely on. No jsdom: render to a string and inspect it.

describe("Button", () => {
  it("primary is moss, at least 48 px high and type=button by default", () => {
    const html = renderToStaticMarkup(<Button>Start kurset</Button>);
    expect(html).toMatch(/^<button type="button"/);
    expect(html).toContain("min-h-tap-min");
    expect(html).toContain("bg-moss");
    expect(html).toContain("text-on-moss");
    expect(html).toContain("rounded-md");
    expect(html).toContain(">Start kurset</button>");
  });

  it("secondary has a 2 px ink border and keeps the 48 px minimum", () => {
    const html = renderToStaticMarkup(
      <Button variant="secondary">Tilbake</Button>,
    );
    expect(html).toContain('type="button"');
    expect(html).toContain("min-h-tap-min");
    expect(html).toContain("border-2 border-ink");
    expect(html).not.toContain("bg-moss");
  });

  it("keeps an explicit type and passes props through", () => {
    const html = renderToStaticMarkup(
      <Button type="submit" disabled className="w-full">
        Send
      </Button>,
    );
    expect(html).toContain('type="submit"');
    expect(html).toContain('disabled=""');
    expect(html).toContain("w-full");
  });
});

describe("IconBadge", () => {
  it.each([
    ["tick", "Fullført"],
    ["cross", "Feil"],
    ["warn", "Advarsel"],
    ["lock", "Låst"],
  ] as const)("%s is an img named %s by default", (kind, name) => {
    const html = renderToStaticMarkup(<IconBadge kind={kind} />);
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${name}"`);
    expect(html).not.toContain("aria-hidden");
  });

  it.each(["tick", "cross", "warn", "lock"] as const)(
    "%s has no circle (circles are for the stump, DEMO pill and hold-ring)",
    (kind) => {
      expect(renderToStaticMarkup(<IconBadge kind={kind} />)).not.toContain(
        "<circle",
      );
    },
  );

  it.each(["tick", "cross"] as const)(
    "%s sits on a rounded square (rounded.sm)",
    (kind) => {
      expect(renderToStaticMarkup(<IconBadge kind={kind} />)).toMatch(
        /<rect [^>]*rx="4"/,
      );
    },
  );

  it("uses a custom label as the accessible name", () => {
    const html = renderToStaticMarkup(<IconBadge kind="lock" label="låst" />);
    expect(html).toContain('aria-label="låst"');
  });

  it('is hidden from assistive tech with label=""', () => {
    const html = renderToStaticMarkup(<IconBadge kind="tick" label="" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("role=");
    expect(html).not.toContain("aria-label");
  });
});

describe("Notice", () => {
  it("is a surface block with a 4 px moss left border, an i and meta text", () => {
    const html = renderToStaticMarkup(
      <Notice>Fremgangen lagres bare i denne nettleseren.</Notice>,
    );
    expect(html).toContain("border-l-4");
    expect(html).toContain("border-moss");
    expect(html).toContain("bg-surface");
    expect(html).toContain("text-meta");
    expect(html).toMatch(
      /<span aria-hidden="true"[^>]*text-meta[^>]*>i<\/span>/,
    );
    expect(html).not.toContain("rounded-full");
    expect(html).toContain("Fremgangen lagres bare i denne nettleseren.");
  });
});

describe("LiveRegion", () => {
  it("polite is role=status", () => {
    const html = renderToStaticMarkup(<LiveRegion>Lagret</LiveRegion>);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-atomic="true"');
    expect(html).toContain("sr-only");
    expect(html).toContain(">Lagret</div>");
  });

  it("assertive is role=alert", () => {
    const html = renderToStaticMarkup(
      <LiveRegion politeness="assertive" visuallyHidden={false}>
        Noe gikk galt
      </LiveRegion>,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-live="assertive"');
    expect(html).not.toContain("sr-only");
  });
});

describe("BackLink", () => {
  it("is a 48 px link with a ‹ before the label", () => {
    const html = renderToStaticMarkup(
      <BackLink href="/kurs" label="Innhold" />,
    );
    expect(html).toMatch(/^<a [^>]*href="\/kurs"/);
    expect(html).toContain("min-h-tap-min");
    expect(html).toMatch(/>‹ (?:<!-- -->)?Innhold<\/a>$/);
  });
});

// Story 2.2 (UX-DR9): the shared content components.

describe("SourceLink", () => {
  const html = renderToStaticMarkup(
    <SourceLink
      source={{ id: "HQ-START", publisher: "Husqvarna", date: "2024-03-01" }}
    />,
  );

  it("links to the source's anchor on /kilder", () => {
    expect(html).toMatch(/^<a [^>]*href="\/kilder#kilde-HQ-START"/);
  });

  it('reads "Kilde: Publisher Year" with a hidden ›, in meta moss-deep', () => {
    const text = html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");
    expect(text).toBe("Kilde: Husqvarna 2024 ›");
    expect(html).toContain('<span aria-hidden="true"> ›</span>');
    expect(html).toContain("text-meta");
    expect(html).toContain("text-moss-deep");
    expect(html).toContain("min-h-tap-min");
  });

  it('says "uten dato" for a source without a date', () => {
    const undated = renderToStaticMarkup(
      <SourceLink
        source={{ id: "SVV", publisher: "Statens vegvesen", date: null }}
      />,
    );
    expect(undated.replace(/<!-- -->/g, "")).toContain(
      "Kilde: Statens vegvesen uten dato",
    );
  });
});

describe("KeyValue", () => {
  const html = renderToStaticMarkup(
    <KeyValue value="70–80°" caption="åpning i felleskåret" />,
  );

  it("shows the value as a serif number over a meta caption", () => {
    expect(html).toMatch(
      /<span class="[^"]*font-serif[^"]*text-number[^"]*">70–80°<\/span><span class="[^"]*text-meta[^"]*">åpning i felleskåret<\/span>/,
    );
  });

  it("sits on ground at rounded.md", () => {
    expect(html).toContain("bg-ground");
    expect(html).toContain("rounded-md");
  });
});

describe("Illustration", () => {
  const html = renderToStaticMarkup(
    <Illustration
      illustration="images/verneutstyr.svg"
      alt="Kari står i fullt verneutstyr."
    />,
  );

  it("is an img with the alt text and the /content/ url", () => {
    expect(html).toMatch(/<img [^>]*alt="Kari står i fullt verneutstyr\."/);
    expect(html).toMatch(/<img [^>]*src="\/content\/images\/verneutstyr\.svg"/);
    expect(html).toMatch(/<img [^>]*width="640"[^>]*height="480"/);
  });

  it("has a rounded.lg frame that clips the image", () => {
    const frame = /<div class="([^"]*)"><img /.exec(html)?.[1].split(" ");
    expect(frame).toEqual(
      expect.arrayContaining(["rounded-lg", "overflow-hidden"]),
    );
  });
});

describe("CourseStep", () => {
  const step: CourseStepData = {
    id: "step-test",
    order: 1,
    title: "Test",
    illustration: "images/test.svg",
    illustrationAlt: "Et bilde.",
    sourceIds: ["SK"],
    keyValues: [{ value: "CE", caption: "merket" }],
    slug: "test",
    body: "## Overskrift\n\n[lenke](https://x)\n\n<b>rå</b> tekst",
  };
  const html = renderToStaticMarkup(
    <CourseStep
      step={step}
      sources={[
        {
          id: "SK",
          title: "t",
          publisher: "Skogkurs",
          date: "2020",
          url: "https://example.no/",
          group: "g",
        },
      ]}
    />,
  );

  it("renders the title as the only heading", () => {
    expect(html.match(/<h[1-6][\s>]/g)).toEqual(["<h1 "]);
    expect(html).not.toContain("<h2");
  });

  it("flattens body Markdown beyond the allow-list to its text", () => {
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map(
      (m) => m[1],
    );
    expect(links).toEqual(["/kilder#kilde-SK"]);
    expect(html).not.toMatch(/<b[\s>]/);
    expect(html).toContain("Overskrift");
    expect(html).toContain("lenke");
  });
});

describe("TopNav", () => {
  const html = renderToStaticMarkup(
    <TopNav
      items={[
        { href: "/kurs", label: "Kurs" },
        { href: "/quiz", label: "Quiz", locked: true },
      ]}
    />,
  );
  const links = [...html.matchAll(/<a [^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);

  it("is the Hovedmeny nav, hidden below lg", () => {
    expect(html).toMatch(
      /^<nav aria-label="Hovedmeny" class="hidden[^"]*lg:block/,
    );
    expect(links).toHaveLength(2);
  });

  it("puts a padlock named låst inside a locked item's link", () => {
    const quiz = links.find((link) => link.includes('href="/quiz"'))!;
    expect(quiz).toMatch(/<svg [^>]*role="img"[^>]*aria-label="låst"/);
  });

  it("gives an unlocked item no padlock", () => {
    const kurs = links.find((link) => link.includes('href="/kurs"'))!;
    expect(kurs).not.toContain("<svg");
    expect(kurs).not.toContain("låst");
  });
});

// Story 2.3 (FR-3, UX-DR6, DR7, DR15): every view state, with a fake 3-step
// course, so each matrix row is covered while the real course has one step.

const STEPS = [
  { id: "step-a", title: "Alfa" },
  { id: "step-b", title: "Beta" },
  { id: "step-c", title: "Gamma" },
];
const STEP_IDS = STEPS.map((step) => step.id);
const withDone = (ids: string[]): Progress => ({
  ...emptyProgress,
  completedStepIds: ids,
});

/** Text a screen reader would read: aria-hidden parts out, img names in. */
function accessibleText(html: string) {
  return html
    .replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<svg[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g, " $1 ")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function rows(html: string) {
  return [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
}

describe("ButtonLink", () => {
  it("is a link that looks like the primary Button", () => {
    const html = renderToStaticMarkup(
      <ButtonLink href="/kurs/step-a">Fortsett: ring 1</ButtonLink>,
    );
    expect(html).toMatch(/^<a [^>]*href="\/kurs\/step-a"/);
    expect(html).toContain("bg-moss");
    expect(html).toContain("min-h-tap-min");
    expect(html).toContain("no-underline");
  });
});

describe("LockState", () => {
  const html = renderToStaticMarkup(
    <LockState
      message="Ta stegene i rekkefølge."
      action={{ href: "/kurs/step-a", label: "Fortsett: ring 1" }}
    />,
  );

  it("has a dashed light-bark outline and is never greyed", () => {
    const frame = /^<div class="([^"]*)"/.exec(html)![1].split(" ");
    expect(frame).toEqual(
      expect.arrayContaining(["border-dashed", "border-bark-light"]),
    );
    // The button's disabled:opacity-60 never applies to a link.
    expect(html.replace("disabled:opacity-60", "")).not.toMatch(
      /opacity|grayscale|text-ink-secondary/,
    );
  });

  it("has a padlock named Låst, the message and the action", () => {
    expect(html).toMatch(/<svg [^>]*role="img"[^>]*aria-label="Låst"/);
    expect(html).toContain("Ta stegene i rekkefølge.");
    expect(html).toMatch(
      /<a [^>]*href="\/kurs\/step-a"[^>]*>Fortsett: ring 1<\/a>/,
    );
  });
});

describe("ContentsListView", () => {
  it("before storage is read: rows in order without state, not interactive", () => {
    const html = renderToStaticMarkup(
      <ContentsListView steps={STEPS} progress={null} noteFor={null} />,
    );
    expect(html).toMatch(/^<ol role="list"/);
    expect(rows(html)).toHaveLength(3);
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("<button");
    expect(html).not.toMatch(/ferdig|du er her|låst|Les igjen/);
    expect(rows(html).map(accessibleText)).toEqual([
      "Alfa Ring 1",
      "Beta Ring 2",
      "Gamma Ring 3",
    ]);
  });

  describe("with step 1 done", () => {
    const html = renderToStaticMarkup(
      <ContentsListView
        steps={STEPS}
        progress={withDone(["step-a"])}
        noteFor={null}
      />,
    );
    const [done, current, locked] = rows(html);

    it("a done row is a link with a tick named ferdig and Les igjen", () => {
      expect(done).toMatch(/^<a [^>]*href="\/kurs\/step-a"/);
      expect(done).toMatch(/<svg [^>]*role="img"[^>]*aria-label="ferdig"/);
      expect(done).toMatch(/<span class="[^"]*text-moss-deep[^"]*">Les igjen/);
      expect(accessibleText(done)).toBe("ferdig Alfa Ring 1 Les igjen");
    });

    it("the current row is a link with the bookmark and handwritten du er her", () => {
      expect(current).toMatch(/^<a [^>]*href="\/kurs\/step-b"/);
      expect(current).toMatch(
        /<svg [^>]*aria-hidden="true"[^>]*><path[^>]*fill-moss/,
      );
      expect(current).toMatch(
        /<span class="[^"]*font-hand text-hand[^"]*">du er her<\/span>/,
      );
      expect(accessibleText(current)).toBe("Beta Ring 2 du er her");
    });

    it("a locked row is a button with a padlock named låst and no href", () => {
      expect(locked).toMatch(/^<button type="button"/);
      expect(locked).not.toContain("href");
      expect(locked).toMatch(/<svg [^>]*role="img"[^>]*aria-label="låst"/);
      expect(accessibleText(locked)).toBe("låst Gamma Ring 3");
    });

    it("no link points to a locked step", () => {
      expect(html).not.toContain('href="/kurs/step-c"');
    });

    it("the handwriting font is used only for du er her", () => {
      expect(html.match(/font-hand/g)).toHaveLength(1);
    });

    it("the locked row's note is mounted, live, described-by and empty", () => {
      const describedBy = /aria-describedby="([^"]+)"/.exec(locked)![1];
      expect(locked).toContain(
        `<p id="${describedBy}" aria-live="polite" class="`,
      );
      expect(locked).toMatch(/aria-live="polite"[^>]*><\/p>$/);
    });
  });

  it("shows the note under the tapped locked row only", () => {
    const html = renderToStaticMarkup(
      <ContentsListView
        steps={STEPS}
        progress={emptyProgress}
        noteFor="step-c"
      />,
    );
    const [, b, c] = rows(html);
    expect(b).toMatch(/aria-live="polite"[^>]*><\/p>$/);
    const describedBy = /aria-describedby="([^"]+)"/.exec(c)![1];
    expect(c).toMatch(
      new RegExp(
        `<p id="${describedBy}" aria-live="polite"[^>]*><span>Ta stegene i rekkefølge\\.</span></p>$`,
      ),
    );
  });

  it("all done: every row is a link to reread", () => {
    const html = renderToStaticMarkup(
      <ContentsListView
        steps={STEPS}
        progress={withDone(STEP_IDS)}
        noteFor={null}
      />,
    );
    expect(html).not.toContain("<button");
    expect(html.match(/Les igjen/g)).toHaveLength(3);
    expect(html).not.toContain("du er her");
  });

  it("order wins: step 3 stored without step 2 is still locked", () => {
    const html = renderToStaticMarkup(
      <ContentsListView
        steps={STEPS}
        progress={withDone(["step-a", "step-c"])}
        noteFor={null}
      />,
    );
    const [, current, locked] = rows(html);
    expect(current).toContain("du er her");
    expect(locked).toMatch(/^<button type="button"/);
  });
});

describe("StepFinishView", () => {
  const render = (
    status: "done" | "current" | "locked" | null,
    isLast = false,
  ) => renderToStaticMarkup(<StepFinishView status={status} isLast={isLast} />);

  it('current step: one primary "Ferdig, neste ring" button', () => {
    const html = render("current");
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toMatch(
      /<button type="button" class="[^"]*bg-moss[^"]*">Ferdig, neste ring<\/button>/,
    );
    expect(html).not.toContain("Du leser igjen");
  });

  it('last step: the button reads "Ferdig"', () => {
    expect(render("current", true)).toMatch(/>Ferdig<\/button>/);
  });

  it("done step: the reread button and the meta line", () => {
    for (const isLast of [false, true]) {
      const html = render("done", isLast);
      expect(html).toContain(
        '<p class="text-meta text-ink-secondary">Du leser igjen. Fremgangen din endres ikke.</p>',
      );
      expect(html).toMatch(/>Ferdig, tilbake til Innhold<\/button>/);
      expect(html).not.toContain("neste ring");
    }
  });

  it("renders nothing before storage is read or when locked", () => {
    expect(render(null)).toBe("");
    expect(render("locked")).toBe("");
  });

  it('"Ferdig" opens the next step, and /kurs after the last one', () => {
    expect(finishHref(STEP_IDS, 0)).toBe("/kurs/step-b");
    expect(finishHref(STEP_IDS, 1)).toBe("/kurs/step-c");
    expect(finishHref(STEP_IDS, 2)).toBe("/kurs");
  });
});

describe("StepGateView", () => {
  const render = (progress: Progress | null, index: number) =>
    renderToStaticMarkup(
      <StepGateView
        progress={progress}
        stepIds={STEP_IDS}
        index={index}
        title={STEPS[index].title}
      >
        <p>STEG-INNHOLD</p>
      </StepGateView>,
    );

  it("renders nothing before storage is read", () => {
    expect(render(null, 0)).toBe("");
  });

  it("shows the step when it is current or done", () => {
    expect(render(emptyProgress, 0)).toBe("<p>STEG-INNHOLD</p>");
    expect(render(withDone(["step-a"]), 0)).toBe("<p>STEG-INNHOLD</p>");
    expect(render(withDone(["step-a"]), 1)).toBe("<p>STEG-INNHOLD</p>");
  });

  it("locked: the title as h1 and the LockState to the current step, no content", () => {
    const html = render(withDone(["step-a"]), 2);
    expect(html).not.toContain("STEG-INNHOLD");
    expect(html).not.toContain("<img");
    expect(html.match(/<h[1-6][\s>]/g)).toEqual(["<h1 "]);
    expect(html).toMatch(/<h1 [^>]*>Gamma<\/h1>/);
    expect(html).toContain("Ta stegene i rekkefølge.");
    expect(html).toMatch(
      /<a [^>]*href="\/kurs\/step-b"[^>]*>Fortsett: ring 2<\/a>/,
    );
  });

  it("fresh browser: a later step points back to ring 1", () => {
    expect(render(emptyProgress, 1)).toMatch(
      /<a [^>]*href="\/kurs\/step-a"[^>]*>Fortsett: ring 1<\/a>/,
    );
  });
});

describe("CourseStep finish slot", () => {
  it("renders children last inside the article, after the sources", () => {
    const html = renderToStaticMarkup(
      <CourseStep
        step={{
          id: "step-test",
          order: 1,
          title: "Test",
          illustration: "images/test.svg",
          illustrationAlt: "Et bilde.",
          sourceIds: ["SK"],
          keyValues: [{ value: "CE", caption: "merket" }],
          slug: "test",
          body: "Tekst.",
        }}
        sources={[
          {
            id: "SK",
            title: "t",
            publisher: "Skogkurs",
            date: "2020",
            url: "https://example.no/",
            group: "g",
          },
        ]}
      >
        <button type="button">SLUTT</button>
      </CourseStep>,
    );
    expect(html).toMatch(
      /kilde-SK[\s\S]*<\/ul><button type="button">SLUTT<\/button><\/article>$/,
    );
  });
});

describe("baseNavItems", () => {
  it("starts with Kurs, then Kilder and Om innholdet", () => {
    expect(baseNavItems.map((item) => item.label)).toEqual([
      "Kurs",
      "Kilder",
      "Om innholdet",
    ]);
    expect(baseNavItems[0].href).toBe("/kurs");
  });
});
