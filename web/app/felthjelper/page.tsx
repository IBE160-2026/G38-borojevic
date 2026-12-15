import type { Metadata } from "next";

import { AppShell, BackLink } from "@/components/layout";
import { ProgressStump } from "@/components/stump";
import { FieldHelper } from "@/features/field-helper/FieldHelper";
import {
  loadCourse,
  loadPrivacyNotice,
  loadRiskCheckForm,
  loadSafetyGate,
  loadSafetyTexts,
  loadScenarios,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Felthjelper – Felleklar",
};

// Static: the step ids, the gate text, the form and the scenarios are read at build time. Whether the
// page is locked, and which session it shows, comes from this browser (S6, S7).
// The header holds the mini stump, as on a step (EXPERIENCE.md, top of S7).
export default function FieldHelperPage() {
  const stepIds = loadCourse().map((step) => step.id);
  const gate = loadSafetyGate();
  const form = loadRiskCheckForm();
  const texts = loadSafetyTexts();
  const scenarios = loadScenarios();
  const privacy = loadPrivacyNotice();

  return (
    <AppShell
      backLink={
        <>
          <BackLink href="/kurs" label="Innhold" />
          <ProgressStump stepIds={stepIds} size="mini" caption="none" />
        </>
      }
    >
      <FieldHelper
        stepIds={stepIds}
        gate={gate}
        scenarios={scenarios}
        form={form}
        texts={texts}
        privacy={privacy}
      />
    </AppShell>
  );
}
