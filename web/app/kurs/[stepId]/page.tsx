import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppShell, BackLink } from "@/components/layout";
import { ProgressStump } from "@/components/stump";
import { CourseStep } from "@/features/course/CourseStep";
import { StepFinish } from "@/features/course/StepFinish";
import { StepGate } from "@/features/course/StepGate";
import {
  ContentError,
  loadCourse,
  loadCourseStep,
  loadSources,
  type CourseStep as Step,
  type Source,
} from "@/lib/content";

type Props = { params: Promise<{ stepId: string }> };

// Static: one page per content/course file, read at build time (AR8). With
// cacheComponents, dynamicParams is not available, so an unknown id calls
// notFound() instead. The step itself shows once this browser's progress is
// read: open, or the LockState when an earlier step is not done (Story 2.3).
// The header holds "‹ Innhold", "n/N" and the mini stump (Story 2.4).
export function generateStaticParams() {
  return loadCourse().map((step) => ({ stepId: step.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { stepId } = await params;
  const step = loadCourseStep(stepId);
  return { title: `${step?.title ?? "Fant ikke siden"} – Felleklar` };
}

/** The step's sources in sourceIds order; an unknown id stops the build. */
function stepSources(step: Step, sources: Source[]): Source[] {
  return step.sourceIds.map((id) => {
    const source = sources.find((s) => s.id === id);
    if (!source) {
      throw new ContentError(
        `course/${step.slug}.md`,
        "sourceIds",
        `${id} finnes ikke i sources.json`,
      );
    }
    return source;
  });
}

export default async function CourseStepPage({ params }: Props) {
  const { stepId } = await params;
  const course = loadCourse();
  const index = course.findIndex((s) => s.id === stepId);
  if (index === -1) notFound();
  const step = course[index];
  const stepIds = course.map((s) => s.id);
  const n = index + 1;
  const total = course.length;

  return (
    <AppShell
      backLink={
        <>
          <BackLink href="/kurs" label="Innhold" />
          <span className="text-label text-ink-secondary">
            <span aria-hidden="true">
              {n}/{total}
            </span>
            <span className="sr-only">
              Steg {n} av {total}
            </span>
          </span>
          <ProgressStump stepIds={stepIds} size="mini" brightenCurrent />
        </>
      }
    >
      <StepGate stepIds={stepIds} index={index} title={step.title}>
        <CourseStep step={step} sources={stepSources(step, loadSources())}>
          <StepFinish stepIds={stepIds} index={index} />
        </CourseStep>
      </StepGate>
    </AppShell>
  );
}
