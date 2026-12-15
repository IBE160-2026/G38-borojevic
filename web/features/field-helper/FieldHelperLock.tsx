import { LockState } from "@/components/content";
import { ProgressStump } from "@/components/stump";
import { currentStepId, type Progress } from "@/lib/progress";
import type { RunMode } from "@/lib/api";

/**
 * S6, the Field Helper locked (FR-9, UX-DR15): the padlock core, what opens it
 * and the next step as a button. In Demo Mode a meta line says the Field
 * Helper will run in Demo Mode once opened; with no known mode, no line.
 */
export function FieldHelperLock({
  progress,
  stepIds,
  mode,
}: {
  progress: Progress;
  /** Course step ids in `order`. */
  stepIds: string[];
  mode: RunMode | null;
}) {
  // A step that is not done: the next ring. Every ring done: take the Quiz.
  const current = currentStepId(progress, stepIds);
  const action =
    current === null
      ? { href: "/quiz", label: "Ta quizen" }
      : {
          href: `/kurs/${current}`,
          label: `Fortsett: ring ${stepIds.indexOf(current) + 1}`,
        };

  return (
    <div
      data-testid="field-helper-lock"
      className="mx-auto flex w-full max-w-page flex-col gap-5 px-margin-mobile py-7 wrap-break-word lg:px-6"
    >
      <h1 className="font-serif text-heading-1 text-ink">Felthjelper</h1>
      <div className="flex w-full max-w-[200px] justify-center self-center lg:self-start">
        <ProgressStump stepIds={stepIds} size="full" caption="hidden" />
      </div>
      <div className="flex max-w-reading flex-col gap-4">
        <LockState
          message="Felthjelperen åpner når du har bestått quizen."
          action={action}
        />
        {mode === "demo" && (
          <p data-testid="demo-meta" className="text-meta text-ink-secondary">
            Felthjelperen kjører i Demo Mode når den er åpnet.
          </p>
        )}
      </div>
    </div>
  );
}
