import {
  createElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  Illustration,
  KeyValue,
  LockState,
  SourceLink,
  STORAGE_NOTICE,
  StorageNotice,
} from "@/components/content";
import { BackLink } from "@/components/layout/BackLink";
import { baseNavItems, withQuizItem } from "@/components/layout/nav";
import { QuizNavLinkView } from "@/components/layout/QuizNavLink";
import { QuizEntryView } from "@/features/quiz/QuizEntry";
import { ProgressStumpView, Stump } from "@/components/stump";
import {
  ContentsListView,
  type ContentsStep,
} from "@/features/course/ContentsList";
import { CourseStep } from "@/features/course/CourseStep";
import { LandingStartView } from "@/features/course/LandingStart";
import { finishHref, StepFinishView } from "@/features/course/StepFinish";
import { StepGateView } from "@/features/course/StepGate";
import type { CourseStep as CourseStepData } from "@/lib/content/schemas";
import { emptyProgress, type Progress, type RingState } from "@/lib/progress";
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
    expect(rows(html)).toHaveLength(5);
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("<button");
    expect(html).not.toMatch(/ferdig|du er her|låst|Les igjen|åpen/);
    expect(rows(html).map(accessibleText)).toEqual([
      "Alfa Ring 1",
      "Beta Ring 2",
      "Gamma Ring 3",
      "Barken: quizen",
      "Kjernen: felthjelperen",
    ]);
  });

  describe("the bark row (Story 3.2)", () => {
    // The bark is the row before the core (Story 4.4).
    const last = (progress: Progress) =>
      rows(
        renderToStaticMarkup(
          <ContentsListView steps={STEPS} progress={progress} noteFor={null} />,
        ),
      ).at(-2)!;

    it("is next to last, a link to /quiz, and locked in words with a padlock", () => {
      const row = last(withDone(["step-a"]));
      expect(row).toContain('href="/quiz"');
      // The word says it; the padlock is hidden, so "låst" is read once (#48).
      expect(accessibleText(row)).toBe("Barken: quizen Låst");
      expect(row).toMatch(/<svg [^>]*aria-hidden="true"/);
    });

    it("is open once every step is done", () => {
      const row = last(withDone(["step-a", "step-b", "step-c"]));
      expect(row).toContain('href="/quiz"');
      expect(row).not.toContain("Låst");
      expect(accessibleText(row)).toBe("Barken: quizen åpen");
    });

    it("locks again when a step is added", () => {
      const row = last(withDone(["step-a", "step-b"]));
      expect(accessibleText(row)).toContain("Låst");
    });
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

  it('"Ferdig" opens the next step, and /quiz after the last one', () => {
    expect(finishHref(STEP_IDS, 0)).toBe("/kurs/step-b");
    expect(finishHref(STEP_IDS, 1)).toBe("/kurs/step-c");
    expect(finishHref(STEP_IDS, 2)).toBe("/quiz");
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

// Story 2.4 (FR-3, UX-DR5, DR28, DR29, DR3): the Stump, the storage notice
// and the landing states, with a fake 4-ring course.

const FOUR = ["step-a", "step-b", "step-c", "step-d"];

/** The rendered <path> for ring n (1-based). */
function ringTag(html: string, n: number) {
  return new RegExp(`<path [^>]*data-ring="${n}"[^>]*>`).exec(html)?.[0] ?? "";
}
const classesOf = (tag: string) =>
  (/class="([^"]*)"/.exec(tag)?.[1] ?? "").split(" ");

/** What a screen reader reads, joined without extra spaces between spans. */
function spokenText(html: string) {
  return html
    .replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The element tree a component returns, so props that markup drops (event
 * handlers) can be checked. A plain function, called by React, so hooks run.
 */
function treeOf(render: () => ReactNode): ReactNode {
  const sink: { tree: ReactNode } = { tree: null };
  const probe = () => {
    sink.tree = render();
    return null;
  };
  renderToStaticMarkup(createElement(probe));
  return sink.tree;
}

type AnyElement = ReactElement<Record<string, unknown>>;

/** Every element in a tree (not inside child components), depth first. */
function elementsIn(node: ReactNode): AnyElement[] {
  if (Array.isArray(node)) return node.flatMap(elementsIn);
  if (!isValidElement<Record<string, unknown>>(node)) return [];
  return [node, ...elementsIn(node.props.children as ReactNode)];
}

describe("Stump", () => {
  const render = (props: Partial<Parameters<typeof Stump>[0]> = {}) =>
    renderToStaticMarkup(
      <Stump rings={["done", "current", "open", "open"]} {...props} />,
    );

  it("draws one ring per entry, ring 1 innermost", () => {
    const html = render();
    expect(html.match(/data-ring="/g)).toHaveLength(4);
    // Width 60 / 4 = 15: ring 1 is r 24–39 next to the core (r 22), ring 4
    // ends at r 84, inside the bark.
    expect(ringTag(html, 1)).toContain("A39 39");
    expect(ringTag(html, 1)).toContain("A24 24");
    expect(ringTag(html, 4)).toContain("A69 69");
    expect(ringTag(html, 4)).toContain("A84 84");
    expect(html).toMatch(/data-part="core"[^>]*r="22"/);
  });

  it("done rings alternate meadow, meadow-deep, path-sand by ring index", () => {
    const html = render({ rings: ["done", "done", "done", "done"] });
    const fills = [1, 2, 3, 4].map((n) =>
      classesOf(ringTag(html, n)).find((c) => c.startsWith("fill-")),
    );
    expect(fills).toEqual([
      "fill-meadow",
      "fill-meadow-deep",
      "fill-path-sand",
      "fill-meadow",
    ]);
    for (const n of [1, 2, 3, 4]) {
      expect(ringTag(html, n)).toContain('data-state="done"');
      expect(ringTag(html, n)).not.toContain("stroke-dasharray");
    }
  });

  it("the current ring is ochre with a 2 px ink outline", () => {
    const tag = ringTag(render(), 2);
    expect(tag).toContain('data-state="current"');
    expect(classesOf(tag)).toEqual(
      expect.arrayContaining(["fill-ochre", "stroke-ink"]),
    );
    expect(tag).toContain('stroke-width="2"');
    // Full size keeps the 2 px outline centred on the edge.
    expect(tag).not.toContain("paint-order");
    expect(tag).toContain('vector-effect="non-scaling-stroke"');
    expect(tag).toContain('fill-rule="evenodd"');
  });

  it("open rings are surface with a 1.5 px dashed bark-light outline", () => {
    for (const n of [3, 4]) {
      const tag = ringTag(render(), n);
      expect(tag).toContain('data-state="open"');
      expect(classesOf(tag)).toEqual(
        expect.arrayContaining(["fill-surface", "stroke-bark-light"]),
      );
      expect(tag).toContain('stroke-width="1.5"');
      expect(tag).toMatch(/stroke-dasharray="[^"]+"/);
    }
  });

  it("draws open rings first, then done, then current, so the ink is on top", () => {
    const html = render({ rings: ["done", "current", "open", "open"] });
    const at = (n: number) => html.indexOf(`data-ring="${n}"`);
    expect(at(3)).toBeLessThan(at(1));
    expect(at(4)).toBeLessThan(at(1));
    expect(at(1)).toBeLessThan(at(2));
  });

  it("the bark is a dashed bark-light outline at r 92, outermost", () => {
    const bark = /<circle [^>]*data-part="bark"[^>]*>/.exec(render())![0];
    expect(bark).toContain('r="92"');
    expect(classesOf(bark)).toEqual(
      expect.arrayContaining(["fill-none", "stroke-bark-light"]),
    );
    expect(bark).toContain('stroke-width="1.5"');
    expect(bark).toMatch(/stroke-dasharray="[^"]+"/);
  });

  it("the core is bark with the padlock (shackle + ochre body)", () => {
    const html = render();
    expect(html).toMatch(/<circle [^>]*data-part="core"[^>]*class="fill-bark"/);
    const padlock = /<g data-part="padlock"[\s\S]*?<\/g>/.exec(html)![0];
    expect(padlock).toContain('d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9"');
    expect(padlock).toMatch(/<rect [^>]*class="fill-ochre stroke-ink"/);
  });

  it("has one text equivalent, hidden by default, and an aria-hidden drawing", () => {
    const html = render();
    expect(html).toMatch(/<svg [^>]*aria-hidden="true"/);
    expect(html.match(/ringer er fylt/g)).toHaveLength(1);
    expect(html).toContain(
      '<p class="sr-only">1 av 4 ringer er fylt. Quiz låst. Felthjelper låst.</p>',
    );
    expect(spokenText(html)).toBe(
      "1 av 4 ringer er fylt. Quiz låst. Felthjelper låst.",
    );
  });

  it('caption="visible" shows "N av M ringer er fylt" and keeps the rest sr-only', () => {
    const html = render({ caption: "visible" });
    expect(html.match(/ringer er fylt/g)).toHaveLength(1);
    expect(html).toMatch(
      /<p class="[^"]*text-label[^"]*"><span>1 av 4 ringer er fylt<\/span><span class="sr-only">\. (?:<!-- -->)?Quiz låst\. Felthjelper låst\.<\/span><\/p>/,
    );
    expect(spokenText(html)).toBe(
      "1 av 4 ringer er fylt. Quiz låst. Felthjelper låst.",
    );
  });

  it('caption="none" (header mini on Quiz and Field Helper) has no text', () => {
    const html = render({ size: "mini", caption: "none" });
    expect(html).toMatch(/<svg [^>]*aria-hidden="true"/);
    expect(html).not.toContain("ringer er fylt");
    expect(spokenText(html)).toBe("");
  });

  it("counts only done rings: nothing filled, all filled", () => {
    expect(spokenText(render({ rings: ["current", "open"] }))).toMatch(
      /^0 av 2 ringer er fylt\./,
    );
    expect(spokenText(render({ rings: ["done", "done"] }))).toMatch(
      /^2 av 2 ringer er fylt\./,
    );
  });

  it("is status only: no tabindex, role, link, button or handler", () => {
    for (const size of ["full", "mini"] as const) {
      const props = {
        rings: ["done", "current", "open"] as RingState[],
        size,
        caption: "visible" as const,
        highlightedRing: 1,
      };
      const html = renderToStaticMarkup(<Stump {...props} />);
      expect(html).not.toMatch(/tabindex|role=|<a[\s>]|<button|href=/i);
      const elements = elementsIn(treeOf(() => Stump(props)));
      expect(elements.length).toBeGreaterThan(5);
      for (const element of elements) {
        const names = Object.keys(element.props);
        expect(names.filter((name) => /^on[A-Z]/.test(name))).toEqual([]);
        expect(names).not.toContain("tabIndex");
        expect(names).not.toContain("role");
        expect(names).not.toContain("href");
      }
    }
  });

  it("uses theme classes only, never a hex colour", () => {
    expect(render({ highlightedRing: 0 })).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(render({ size: "mini" })).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });

  it("mini: 32 px, fills only, a 1 px ink outline on the current ring and the edge, no padlock", () => {
    const html = render({ size: "mini", caption: "visible" });
    expect(html).toMatch(/<svg [^>]*aria-hidden="true"[^>]*width="32"/);
    expect(html).toContain("size-8");
    expect(html).not.toContain("stroke-dasharray");
    expect(html).not.toContain('data-part="bark"');
    expect(html).not.toContain('data-part="padlock"');
    expect(html).toMatch(/data-part="core"[^>]*class="fill-bark"/);
    const current = ringTag(html, 2);
    expect(classesOf(current)).toEqual(
      expect.arrayContaining(["fill-ochre", "stroke-ink"]),
    );
    expect(current).toContain('stroke-width="1"');
    // The ink goes under the ochre: a ring can be under 1 px wide at 32 px.
    expect(current).toContain('paint-order="stroke"');
    expect(ringTag(html, 3)).not.toContain("stroke");
    expect(html).toMatch(
      /<circle [^>]*data-part="edge"[^>]*r="84"[^>]*class="fill-none stroke-ink"[^>]*stroke-width="1"/,
    );
    // The caption is always hidden on the mini.
    expect(html).toContain('<p class="sr-only">');
    expect(spokenText(html)).toBe(
      "1 av 4 ringer er fylt. Quiz låst. Felthjelper låst.",
    );
  });

  it("highlightedRing outlines that ring 3 px moss-deep, drawn on top", () => {
    const html = render({ highlightedRing: 2 });
    expect(html.match(/data-highlighted="true"/g)).toHaveLength(1);
    expect(ringTag(html, 3)).toContain('data-highlighted="true"');
    const outline = /<path [^>]*data-part="highlight"[^>]*>/.exec(html)![0];
    // The outline follows ring 3's own shape.
    expect(outline).toContain(/ d="[^"]*"/.exec(ringTag(html, 3))![0]);
    expect(classesOf(outline)).toEqual(
      expect.arrayContaining(["fill-none", "stroke-moss-deep"]),
    );
    expect(outline).toContain('stroke-width="3"');
    for (const n of [1, 2, 3, 4]) {
      expect(html.indexOf(`data-ring="${n}"`)).toBeLessThan(
        html.indexOf('data-part="highlight"'),
      );
    }
  });

  it("no highlight for null or an index outside the rings", () => {
    for (const highlightedRing of [null, -1, 4]) {
      const html = render({ highlightedRing });
      expect(html).not.toContain("data-highlighted");
      expect(html).not.toContain('data-part="highlight"');
    }
  });

  it("pending: every ring open, no current, no text, the drawing aria-hidden", () => {
    for (const caption of ["visible", "hidden"] as const) {
      const html = render({ pending: true, caption });
      expect(html).toContain('data-pending="true"');
      expect(html.match(/data-state="open"/g)).toHaveLength(4);
      expect(html).not.toMatch(/data-state="(?:done|current)"/);
      expect(html).not.toContain("ringer er fylt");
      expect(html).not.toContain("låst");
      expect(spokenText(html)).toBe("");
    }
    // A visible caption keeps its line, empty and hidden. The placeholder is a
    // non-breaking space: a collapsible space would give the line no height.
    const placeholder =
      /<p aria-hidden="true" class="text-label">(.*?)<\/p><\/div>$/.exec(
        render({ pending: true, caption: "visible" }),
      );
    expect(placeholder?.[1]).toBe("\u00a0");
  });
});

describe("ProgressStumpView", () => {
  const render = (progress: Progress | null) =>
    renderToStaticMarkup(
      <ProgressStumpView progress={progress} stepIds={FOUR} />,
    );
  const states = (html: string) =>
    [1, 2, 3, 4].map(
      (n) => /data-state="(\w+)"/.exec(ringTag(html, n))?.[1] ?? "",
    );

  it("is pending until storage is read", () => {
    const html = render(null);
    expect(html).toContain('data-pending="true"');
    expect(states(html)).toEqual(["open", "open", "open", "open"]);
    expect(html).not.toContain("ringer er fylt");
  });

  it("fresh: ring 1 current, 0 av 4", () => {
    const html = render(emptyProgress);
    expect(states(html)).toEqual(["current", "open", "open", "open"]);
    expect(spokenText(html)).toBe(
      "0 av 4 ringer er fylt. Quiz låst. Felthjelper låst.",
    );
  });

  it("ring states come from the progress selectors", () => {
    expect(states(render(withDone(["step-a", "step-b"])))).toEqual([
      "done",
      "done",
      "current",
      "open",
    ]);
    // Out of order: ring 3 stored without ring 2 stays open.
    const outOfOrder = render(withDone(["step-a", "step-c"]));
    expect(states(outOfOrder)).toEqual(["done", "current", "open", "open"]);
    expect(spokenText(outOfOrder)).toMatch(/^1 av 4 ringer er fylt\./);
    // Unknown ids fill nothing.
    const unknown = render(withDone(["step-gone"]));
    expect(states(unknown)).toEqual(["current", "open", "open", "open"]);
    expect(spokenText(unknown)).toMatch(/^0 av 4 ringer er fylt\./);
    expect(states(render(withDone(FOUR)))).toEqual([
      "done",
      "done",
      "done",
      "done",
    ]);
  });

  it("enterFrom draws the rings as they were before that step was finished", () => {
    const progress = withDone(["step-a", "step-b"]);
    const html = (enterFrom: string | null) =>
      renderToStaticMarkup(
        <ProgressStumpView
          progress={progress}
          stepIds={FOUR}
          enterFrom={enterFrom}
        />,
      );
    // Ring 2 was just finished: it is current again and ring 3 is open.
    expect(states(html("step-b"))).toEqual(["done", "current", "open", "open"]);
    // A step that is not done, or an unknown id, changes nothing.
    expect(states(html("step-c"))).toEqual(["done", "done", "current", "open"]);
    expect(states(html("step-gone"))).toEqual([
      "done",
      "done",
      "current",
      "open",
    ]);
    expect(states(html(null))).toEqual(["done", "done", "current", "open"]);
  });
});

describe("StorageNotice", () => {
  const html = renderToStaticMarkup(<StorageNotice />);

  it("is a Notice with the one shared storage text", () => {
    expect(html).toContain("border-moss");
    expect(spokenText(html)).toBe(STORAGE_NOTICE);
  });

  it("names every reason progress can be gone", () => {
    expect(STORAGE_NOTICE).toMatch(
      /^Fremgangen lagres bare i denne nettleseren\. /,
    );
    expect(STORAGE_NOTICE).toContain("annen nettleser");
    expect(STORAGE_NOTICE).toContain("annen enhet");
    expect(STORAGE_NOTICE).toContain("sletter nettleserdata");
    expect(STORAGE_NOTICE).toContain("nullstille fremgangen");
    expect(STORAGE_NOTICE).not.toContain("!");
  });
});

describe("LandingStartView", () => {
  const steps = FOUR.map((id) => ({ id }));
  const render = (progress: Progress | null) =>
    renderToStaticMarkup(
      <LandingStartView steps={steps} progress={progress}>
        <p>INTRO</p>
      </LandingStartView>,
    );
  const h1 = (html: string) =>
    spokenText(/<h1[^>]*>[\s\S]*?<\/h1>/.exec(html)![0]);
  const links = (html: string) =>
    [...html.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
      (m) => ({
        href: m[1],
        text: spokenText(m[2]),
        primary: m[0].includes("bg-moss"),
      }),
    );
  const caption = (html: string) =>
    /<span>(\d+ av \d+ ringer er fylt)<\/span>/.exec(
      html.replace(/<!-- -->/g, ""),
    )?.[1];

  it("before storage is read: first-visit heading and intro, no action, pending stump", () => {
    const html = render(null);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(h1(html)).toBe("Lær å felle et tre, ring for ring.");
    expect(html).toContain("<p>INTRO</p>");
    expect(links(html)).toEqual([]);
    expect(html).toContain('data-pending="true"');
    expect(html).not.toContain("ringer er fylt");
  });

  it("first visit: Start kurset opens step 1, the stump says 0 av 4", () => {
    const html = render(emptyProgress);
    expect(h1(html)).toBe("Lær å felle et tre, ring for ring.");
    expect(caption(html)).toBe("0 av 4 ringer er fylt");
    expect(links(html)).toEqual([
      { href: "/kurs/step-a", text: "Start kurset", primary: true },
    ]);
    expect(html).not.toContain("Hei igjen");
  });

  it("lost, unknown or out-of-order-only progress looks like a first visit", () => {
    for (const ids of [[], ["step-gone"], ["step-b", "step-c"]]) {
      const html = render(withDone(ids));
      expect(h1(html)).toBe("Lær å felle et tre, ring for ring.");
      expect(caption(html)).toBe("0 av 4 ringer er fylt");
      expect(links(html).map((link) => link.text)).toEqual(["Start kurset"]);
    }
  });

  it("returning mid-course: greeting, the ring that waits, Fortsett and Se hele innholdet", () => {
    const html = render(withDone(["step-a", "step-b"]));
    expect(h1(html)).toBe("Hei igjen. Ring 3 venter.");
    expect(caption(html)).toBe("2 av 4 ringer er fylt");
    expect(links(html)).toEqual([
      {
        href: "/kurs/step-c",
        text: "Fortsett der du slapp: ring 3",
        primary: true,
      },
      { href: "/kurs", text: "Se hele innholdet", primary: false },
    ]);
    expect(html).toMatch(
      /<a class="[^"]*border-2 border-ink[^"]*" href="\/kurs"/,
    );
    expect(html).not.toContain("Start kurset");
  });

  it("returning with a gap: Fortsett goes to the first ring not done", () => {
    const html = render(withDone(["step-a", "step-c"]));
    expect(h1(html)).toBe("Hei igjen. Ring 2 venter.");
    expect(caption(html)).toBe("1 av 4 ringer er fylt");
    expect(links(html)[0]).toEqual({
      href: "/kurs/step-b",
      text: "Fortsett der du slapp: ring 2",
      primary: true,
    });
  });

  it("complete: every ring filled, Se hele innholdet is the one primary", () => {
    const html = render(withDone(FOUR));
    expect(h1(html)).toBe("Hei igjen. Alle ringene er fylt.");
    expect(caption(html)).toBe("4 av 4 ringer er fylt");
    expect(links(html)).toEqual([
      { href: "/kurs", text: "Se hele innholdet", primary: true },
    ]);
    expect(html).not.toMatch(/Fortsett|Start kurset|venter/);
  });

  it("every state: one primary at most, DOM order h1, stump, intro, actions, no !", () => {
    for (const progress of [
      null,
      emptyProgress,
      withDone(["step-a"]),
      withDone(FOUR),
    ]) {
      const html = render(progress);
      expect(links(html).filter((link) => link.primary).length).toBeLessThan(2);
      const order = ["<h1", 'data-testid="stump"', "INTRO"].map((s) =>
        html.indexOf(s),
      );
      expect(order).toEqual([...order].sort((a, b) => a - b));
      const firstLink = html.indexOf("<a ");
      if (firstLink !== -1) {
        expect(firstLink).toBeGreaterThan(html.indexOf("INTRO"));
      }
      expect(spokenText(html)).not.toContain("!");
      expect(html.match(/ringer er fylt/g)?.length ?? 0).toBeLessThan(2);
    }
  });

  it("desktop puts the text left and the stump right", () => {
    const html = render(emptyProgress);
    expect(html).toMatch(/^<div class="[^"]*lg:grid-cols-/);
    // The text column is the reading width from the theme, not a literal.
    const gridClasses = /^<div class="([^"]*)"/.exec(html)![1].split(/\s+/);
    expect(gridClasses).toEqual(
      expect.arrayContaining([
        "lg:grid-cols-[minmax(0,var(--container-reading))_320px]",
        "lg:grid-rows-[auto_auto_1fr]",
      ]),
    );
    expect(html).not.toMatch(/\b640px\b/);
    expect(html).toMatch(/<h1 class="[^"]*lg:col-start-1/);
    expect(html).toMatch(
      /<div class="[^"]*lg:col-start-2[^"]*"><div data-testid="stump"/,
    );
  });
});

describe("ContentsListView onHighlight", () => {
  const handled = (progress: Progress | null, withHandler = true) => {
    const onHighlight = vi.fn();
    const tree = treeOf(() =>
      ContentsListView({
        steps: STEPS as ContentsStep[],
        progress,
        noteFor: null,
        onHighlight: withHandler ? onHighlight : undefined,
      }),
    );
    const rowsWithHandlers = elementsIn(tree).filter(
      (element) => typeof element.props.onMouseEnter === "function",
    );
    return { onHighlight, rowsWithHandlers };
  };
  const call = (element: AnyElement, name: string) =>
    (element.props[name] as () => void)();

  it("hover and focus on each row report its index; leave and blur clear it", () => {
    const { onHighlight, rowsWithHandlers } = handled(withDone(["step-a"]));
    // Done link, current link and locked button: every row with a state.
    expect(rowsWithHandlers).toHaveLength(3);
    rowsWithHandlers.forEach((row, index) => {
      onHighlight.mockClear();
      call(row, "onMouseEnter");
      call(row, "onMouseLeave");
      call(row, "onFocus");
      call(row, "onBlur");
      expect(onHighlight.mock.calls).toEqual([
        [index],
        [null],
        [index],
        [null],
      ]);
    });
  });

  it("rows without state, or without onHighlight, get no handlers", () => {
    expect(handled(null).rowsWithHandlers).toHaveLength(0);
    expect(handled(emptyProgress, false).rowsWithHandlers).toHaveLength(0);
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

  it("withQuizItem puts Quiz right after Kurs", () => {
    const items = withQuizItem(baseNavItems, ["step-a", "step-b"]);
    expect(items.map((item) => item.label)).toEqual([
      "Kurs",
      "Quiz",
      "Kilder",
      "Om innholdet",
    ]);
    expect(items[1]).toMatchObject({
      href: "/quiz",
      quizStepIds: ["step-a", "step-b"],
    });
  });
});

describe("QuizNavLinkView", () => {
  const nav = (progress: Progress | null) =>
    renderToStaticMarkup(
      <QuizNavLinkView
        label="Quiz"
        href="/quiz"
        stepIds={["step-a", "step-b"]}
        progress={progress}
      />,
    );

  it("shows a named padlock while locked, and is still a link", () => {
    const html = nav(withDone(["step-a"]));
    expect(html).toContain('href="/quiz"');
    expect(html).toMatch(/aria-label="låst"/);
  });

  it("has no padlock when open or before storage is read", () => {
    expect(nav(withDone(["step-a", "step-b"]))).not.toContain("låst");
    expect(nav(null)).not.toContain("låst");
  });
});

describe("QuizEntryView", () => {
  const ids = ["step-a", "step-b", "step-c"];
  const view = (progress: Progress | null) =>
    renderToStaticMarkup(<QuizEntryView progress={progress} stepIds={ids} />);

  it("shows nothing before storage is read", () => {
    expect(view(null)).toBe("");
  });

  it("locked: words, a way to the current ring, no start button", () => {
    const html = view(withDone(["step-a"]));
    expect(html).toContain("Låst til ring 3 er fylt.");
    expect(html).toMatch(
      /<a [^>]*href="\/kurs\/step-b"[^>]*>Fortsett: ring 2</,
    );
    expect(html).not.toContain("Start quizen");
    expect(html).not.toContain("<button");
  });

  it("locked: the stump sits over the lock, as on the Field Helper lock (S6)", () => {
    const html = view(withDone(["step-a"]));
    expect(html).toContain('data-testid="stump"');
    expect(html.indexOf('data-testid="stump"')).toBeLessThan(
      html.indexOf("Låst til ring 3 er fylt."),
    );
  });

  it("open (S3): complete sentence, closed bark and a Start quizen button", () => {
    const html = view(withDone(ids));
    expect(html).toContain("Quizen er åpen.");
    expect(html).toMatch(/<button[^>]*>Start quizen<\/button>/);
    expect(html).not.toContain("Låst til ring");
    expect(html).not.toContain("!");
  });

  it("relocks when a step is added after the course was completed", () => {
    const html = renderToStaticMarkup(
      <QuizEntryView progress={withDone(ids)} stepIds={[...ids, "step-d"]} />,
    );
    expect(html).toContain("Låst til ring 4 er fylt.");
    expect(html).toContain("Fortsett: ring 4");
  });
});

describe("Stump with the bark open (Story 3.2)", () => {
  const html = renderToStaticMarkup(
    <Stump rings={["done", "done"]} quiz={{ status: "open" }} />,
  );

  it("draws the bark as 20 segments instead of the dashed circle", () => {
    expect(html.match(/data-segment="/g)).toHaveLength(20);
    expect(html).not.toMatch(/<circle[^>]*data-part="bark"/);
  });

  it("says in words that the Quiz is open", () => {
    expect(html).toContain("Quiz åpen.");
    expect(html).not.toContain("Quiz låst.");
  });

  it("a locked bark keeps the dashed circle and no segments", () => {
    const locked = renderToStaticMarkup(<Stump rings={["done", "open"]} />);
    expect(locked).toMatch(/<circle[^>]*data-part="bark"/);
    expect(locked).not.toContain("data-segment");
  });

  it("ProgressStumpView opens the bark when every step is done", () => {
    const view = renderToStaticMarkup(
      <ProgressStumpView
        progress={withDone(["step-a", "step-b"])}
        stepIds={["step-a", "step-b"]}
        size="full"
      />,
    );
    expect(view).toContain("2 av 2 ringer er fylt. Quiz åpen.");
  });
});
