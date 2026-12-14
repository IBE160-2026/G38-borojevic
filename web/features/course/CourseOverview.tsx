"use client";

import { useLayoutEffect, useState } from "react";

import { ProgressStump } from "@/components/stump";

import { ContentsList, type ContentsStep } from "./ContentsList";

/**
 * /kurs (S1, Story 2.4): the Stump and the Contents list. Phone: stump on
 * top, list below. Desktop: stump left, list right. Hovering or focusing a
 * row outlines its ring; the stump itself is status only.
 */
export function CourseOverview({ steps }: { steps: ContentsStep[] }) {
  const [highlighted, setHighlighted] = useState<number | null>(null);

  // The route stays mounted but hidden after navigation (Activity), and a
  // click away fires no mouseleave: clear the outline when it is hidden.
  useLayoutEffect(() => () => setHighlighted(null), []);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-7">
      <div className="motion-zoom-in flex w-full max-w-[320px] justify-center self-center lg:shrink-0 lg:self-start">
        <ProgressStump
          stepIds={steps.map((step) => step.id)}
          size="full"
          caption="hidden"
          highlightedRing={highlighted}
        />
      </div>
      <div className="motion-slide-up w-full min-w-0 max-w-reading lg:flex-1">
        <ContentsList steps={steps} onHighlight={setHighlighted} />
      </div>
    </div>
  );
}
