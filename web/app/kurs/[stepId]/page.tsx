import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AppShell, BackLink } from "@/components/layout";
import { CourseStep } from "@/features/course/CourseStep";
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
// notFound() instead.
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
        </>
      }
    >
      <CourseStep step={step} sources={stepSources(step, loadSources())} />
    </AppShell>
  );
}
