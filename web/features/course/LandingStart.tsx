"use client";

import type { ReactNode } from "react";

import { ProgressStumpView } from "@/components/stump";
import { ButtonLink } from "@/components/ui";
import {
  currentStepId,
  filledRingCount,
  useProgress,
  type Progress,
} from "@/lib/progress";

type LandingStartProps = {
  /** Course step ids in `order`. */
  steps: { id: string }[];
  /** The intro paragraphs, shown in every state. */
  children: ReactNode;
};

const FIRST_VISIT_HEADING = "Lær å felle et tre, ring for ring.";

/**
 * The top of the landing page (S0, Story 2.4): heading, Stump, intro and the
 * way into the course, for a first visit or a returning one.
 */
export function LandingStart(props: LandingStartProps) {
  return <LandingStartView progress={useProgress()} {...props} />;
}

/**
 * Four states. null (storage not read yet): the first-visit heading, a
 * pending stump and no actions. First visit (no ring filled, also after lost
 * or reset progress): "Start kurset". Returning: "Hei igjen." and the ring
 * that waits. Complete: every ring filled, "Se hele innholdet".
 */
export function LandingStartView({
  steps,
  progress,
  children,
}: LandingStartProps & { progress: Progress | null }) {
  const ids = steps.map((step) => step.id);
  const filled = progress ? filledRingCount(progress, ids) : 0;
  const current = progress ? currentStepId(progress, ids) : null;
  const ringN = current ? ids.indexOf(current) + 1 : 0;
  const returning = progress !== null && filled > 0;

  let heading: ReactNode = FIRST_VISIT_HEADING;
  let actions: ReactNode = null;
  if (progress !== null && !returning && ids.length > 0) {
    actions = <ButtonLink href={`/kurs/${ids[0]}`}>Start kurset</ButtonLink>;
  }
  if (returning) {
    heading = (
      <>
        Hei igjen.{" "}
        <span className="block">
          {current ? `Ring ${ringN} venter.` : "Alle ringene er fylt."}
        </span>
      </>
    );
    actions = current ? (
      <>
        <ButtonLink href={`/kurs/${current}`} className="text-center">
          Fortsett der du slapp: ring {ringN}
        </ButtonLink>
        <ButtonLink href="/kurs" variant="secondary" className="text-center">
          Se hele innholdet
        </ButtonLink>
      </>
    ) : (
      <ButtonLink href="/kurs">Se hele innholdet</ButtonLink>
    );
  }

  return (
    // Phone: h1, stump, intro, actions (DOM order). Desktop: text left,
    // stump right, spanning the text rows. The text column takes the reading
    // width from the theme token behind max-w-reading.
    <div className="grid max-w-reading gap-5 lg:max-w-none lg:grid-cols-[minmax(0,var(--container-reading))_320px] lg:grid-rows-[auto_auto_1fr] lg:justify-between lg:gap-x-7">
      <h1 className="font-serif text-display text-ink lg:col-start-1">
        {heading}
      </h1>
      <div className="flex justify-center lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:items-start">
        <ProgressStumpView
          progress={progress}
          stepIds={ids}
          size="full"
          caption="visible"
        />
      </div>
      <div className="flex flex-col gap-4 lg:col-start-1">{children}</div>
      {actions && (
        <div className="flex flex-wrap items-start gap-3 lg:col-start-1">
          {actions}
        </div>
      )}
    </div>
  );
}
