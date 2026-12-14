"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The step's h1. It takes focus on mount, so a screen reader starts at the
 * step title after each step change (Epic 2 accessibility rule). The page
 * does not scroll for it, so going back keeps the scroll position.
 */
export function StepHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="font-serif text-heading-1 text-ink focus:outline-none"
    >
      {children}
    </h1>
  );
}
