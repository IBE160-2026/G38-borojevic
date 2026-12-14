import type { Metadata } from "next";
import Link from "next/link";

import { AppShell } from "@/components/layout";
import { loadCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: "Innhold – Felleklar",
};

// Static: the steps are read at build time from web/.content. Plain ordered
// links for now; the contents rows, states and the Stump come in 2.3 and 2.4.
export default function CoursePage() {
  const course = loadCourse();

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-5 px-margin-mobile py-7 wrap-break-word">
        <h1 className="font-serif text-heading-1 text-ink">Innhold</h1>
        <ol className="flex list-decimal flex-col gap-1 pl-5">
          {course.map((step) => (
            <li key={step.id}>
              <Link
                href={`/kurs/${step.id}`}
                className="inline-flex min-h-tap-min min-w-tap-min items-center"
              >
                {step.title}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </AppShell>
  );
}
