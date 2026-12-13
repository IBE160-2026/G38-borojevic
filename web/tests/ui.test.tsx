import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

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
