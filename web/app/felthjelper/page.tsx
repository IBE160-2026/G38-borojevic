import type { Metadata } from "next";

import { AppShell, BackLink } from "@/components/layout";
import { FieldHelper } from "@/features/field-helper/FieldHelper";
import { loadCourse, loadSafetyGate } from "@/lib/content";

export const metadata: Metadata = {
  title: "Felthjelper – Felleklar",
};

// Static: the step ids and the gate text are read at build time. Whether the
// page is locked, and which session it shows, comes from this browser (S6, S7).
export default function FieldHelperPage() {
  const stepIds = loadCourse().map((step) => step.id);
  const gate = loadSafetyGate();

  return (
    <AppShell backLink={<BackLink href="/kurs" label="Innhold" />}>
      <FieldHelper stepIds={stepIds} gate={gate} />
    </AppShell>
  );
}
