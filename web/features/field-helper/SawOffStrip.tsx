"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

/** The strip itself: full width, signal colored, no button and no handler. */
export function SawOffStripView({ text }: { text: string }) {
  return (
    <div
      data-testid="saw-off-strip"
      className="w-full bg-signal px-margin-mobile py-3 text-center text-label text-surface"
    >
      {text}
    </div>
  );
}

/**
 * The saw-off strip (UX-DR17, FR-10). It is the first element of the page, in
 * reading order too, and sticks to the top of the viewport for the whole
 * session: it cannot be closed and scrolling does not move it. It is placed
 * first in `body` (a sticky element only stays inside its parent, and the page
 * content is shorter than the page) and removed again when the session ends.
 */
export function SawOffStrip({ text }: { text: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    // A named section is a landmark, so the strip is not loose content outside
    // every landmark (axe "region") and a screen reader can jump to it.
    const element = document.createElement("section");
    element.setAttribute("aria-label", "Påminnelse");
    element.className = "sticky top-0 z-40 w-full";
    element.dataset.part = "saw-off-host";
    document.body.prepend(element);
    // Before the first paint, so the strip never appears late.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHost(element);
    return () => {
      element.remove();
    };
  }, []);

  return host ? createPortal(<SawOffStripView text={text} />, host) : null;
}
