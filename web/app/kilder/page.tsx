import type { Metadata } from "next";

import { AppShell } from "@/components/layout";
import {
  groupSources,
  loadAbout,
  loadSources,
  sourceAnchor,
  sourceYear,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Kilder og om innholdet – Felleklar",
};

// Static: content is read at build time from web/.content (UX-DR31, FR-2).
// "Om innholdet" comes first, so the footer link shows it without scrolling.
export default function KilderPage() {
  const about = loadAbout();
  const groups = groupSources(loadSources());

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-7 px-margin-mobile py-7 wrap-break-word">
        <h1 className="font-serif text-heading-1 text-ink">
          Kilder og om innholdet
        </h1>

        <section
          id="om-innholdet"
          aria-labelledby="om-innholdet-tittel"
          className="flex flex-col gap-4"
        >
          <h2
            id="om-innholdet-tittel"
            className="font-serif text-heading-2 text-ink"
          >
            Om innholdet
          </h2>
          {about.map((paragraph, index) => (
            // Paragraphs have no id and may repeat; their order is fixed.
            <p key={index}>{paragraph}</p>
          ))}
        </section>

        {groups.map((group, index) => (
          <section
            key={group.heading}
            aria-labelledby={`kildegruppe-${index}`}
            className="flex flex-col gap-3"
          >
            <h2
              id={`kildegruppe-${index}`}
              className="font-serif text-heading-2 text-ink"
            >
              {group.heading}
            </h2>
            {/* role="list": Safari drops list semantics when list-style is none. */}
            <ul role="list" className="flex flex-col gap-3">
              {group.sources.map((source) => (
                <li
                  key={source.id}
                  id={sourceAnchor(source.id)}
                  className="-mx-2 rounded-md px-2 py-1 target:bg-path-sand"
                >
                  <a
                    href={source.url}
                    className="inline-flex min-h-tap-min min-w-tap-min items-center"
                  >
                    <span>
                      {source.title}
                      <span className="sr-only"> (åpner kildens nettsted)</span>
                      <span aria-hidden="true"> ↗</span>
                    </span>
                  </a>
                  <p className="text-meta text-ink-secondary">
                    {source.publisher} · {sourceYear(source)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
