import { Notice } from "@/components/ui";

/**
 * The storage notice on / and /kurs (FR-3, UX-DR29). Static and shown on
 * every visit: lost progress looks exactly like a first visit, so the notice
 * names every reason it can happen.
 */
export const STORAGE_NOTICE =
  "Fremgangen lagres bare i denne nettleseren. Åpner du Felleklar i en annen nettleser eller på en annen enhet, begynner du på nytt. Det samme skjer hvis du sletter nettleserdata, eller hvis en oppdatering av Felleklar må nullstille fremgangen.";

export function StorageNotice() {
  return (
    <Notice>
      <p>{STORAGE_NOTICE}</p>
    </Notice>
  );
}
