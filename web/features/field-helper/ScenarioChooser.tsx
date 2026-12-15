import { Button } from "@/components/ui";
import type { Scenario } from "@/lib/content/schemas";

/** S12 (UX-DR26): every Test Scenario as "N · title", one tap each. */
export function ScenarioChooser({
  scenarios,
  onPick,
}: {
  scenarios: Scenario[];
  onPick: (scenario: Scenario) => void;
}) {
  return (
    <section
      data-testid="scenario-chooser"
      aria-labelledby="chooser-heading"
      className="flex flex-col gap-4"
    >
      <h2 id="chooser-heading" className="font-serif text-heading-2 text-ink">
        Velg et testscenario
      </h2>
      <p className="max-w-reading text-body text-ink">
        Felthjelperen kjører uten KI-nøkkel. Velg et lagret scenario og se hva
        den svarer.
      </p>
      <ul className="flex flex-col gap-3">
        {scenarios.map((scenario) => (
          <li key={scenario.id}>
            <Button
              variant="secondary"
              data-testid={`scenario-${scenario.number}`}
              className="w-full justify-start text-left"
              onClick={() => onPick(scenario)}
            >
              {scenario.number} · {scenario.title}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
