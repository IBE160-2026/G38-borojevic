import type { Metadata } from "next";

import { AppShell } from "@/components/layout";
import { Notice } from "@/components/ui";
import { ContentsList } from "@/features/course/ContentsList";
import { loadCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: "Innhold – Felleklar",
};

// Static: the steps are read at build time from web/.content. The row states
// come from this browser's progress after load (Story 2.3); the Stump comes
// in Story 2.4.
export default function CoursePage() {
  const steps = loadCourse().map(({ id, title }) => ({ id, title }));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-5 px-margin-mobile py-7 wrap-break-word">
        <h1 className="font-serif text-heading-1 text-ink">Innhold</h1>
        <ContentsList steps={steps} />
        <Notice>
          <p>
            Fremgangen lagres bare i denne nettleseren. Åpner du Felleklar i en
            annen nettleser eller på en annen enhet, begynner du på nytt.
          </p>
        </Notice>
      </div>
    </AppShell>
  );
}
