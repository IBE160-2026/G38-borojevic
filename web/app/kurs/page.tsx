import type { Metadata } from "next";

import { StorageNotice } from "@/components/content";
import { AppShell } from "@/components/layout";
import { CourseOverview } from "@/features/course/CourseOverview";
import { loadCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: "Innhold – Felleklar",
};

// Static: the steps are read at build time from web/.content. The Stump and
// the row states come from this browser's progress after load (Stories 2.3
// and 2.4).
export default function CoursePage() {
  const steps = loadCourse().map(({ id, title }) => ({ id, title }));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-page flex-col gap-5 px-margin-mobile py-7 wrap-break-word lg:px-6">
        <h1 className="font-serif text-heading-1 text-ink">Innhold</h1>
        <CourseOverview steps={steps} />
        <div className="max-w-reading">
          <StorageNotice />
        </div>
      </div>
    </AppShell>
  );
}
