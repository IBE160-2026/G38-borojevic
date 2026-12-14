import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Illustration, KeyValue, SourceLink } from "@/components/content";
import { BackLink } from "@/components/layout/BackLink";
import { CourseStep } from "@/features/course/CourseStep";
import type { CourseStep as CourseStepData } from "@/lib/content/schemas";
import { TopNav } from "@/components/layout/TopNav";
import { Button, IconBadge, LiveRegion, Notice } from "@/components/ui";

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
