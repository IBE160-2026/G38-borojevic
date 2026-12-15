import type { ReactNode } from "react";

import { Button } from "@/components/ui";
import type {
  RiskCheckField,
  RiskCheckForm as RiskCheckFormContent,
  Scenario,
  ScenarioForm,
} from "@/lib/content/schemas";

export const DIAMETER_MISSING_TEXT = "Mål stammen i brysthøyde først.";

/** A stored value as the form reads it: missing and null are both unknown. */
function valueOf(form: ScenarioForm, key: string) {
  return form[key] ?? null;
}

/** The text a read-only form shows for one field ("Vet ikke" when unknown). */
export function displayValue(field: RiskCheckField, form: ScenarioForm) {
  const value = valueOf(form, field.key);
  if (field.kind === "number") {
    return typeof value === "number" ? `${value} cm` : field.missing;
  }
  const choice = field.choices.find((c) => c.value === value);
  return choice?.label ?? field.choices.find((c) => c.value === null)?.label;
}

/** "Send" is held back in editable mode until the diameter is a number. */
export function diameterMissing(form: ScenarioForm): boolean {
  const value = valueOf(form, "diameterCm");
  return typeof value !== "number" || !Number.isFinite(value) || value <= 0;
}

/** Read-only: a description list, so each value is read with its question. */
function ReadOnlyFields({
  content,
  form,
}: {
  content: RiskCheckFormContent;
  form: ScenarioForm;
}) {
  return (
    <dl className="flex flex-col gap-4" data-testid="risk-check-form">
      {content.fields.map((field) => (
        <div key={field.key} className="flex flex-col gap-1">
          <dt className="text-label text-ink">
            {field.question}
            <span className="block text-meta font-normal text-ink-secondary">
              {field.help}
            </span>
          </dt>
          <dd data-testid={`value-${field.key}`} className="text-body text-ink">
            {displayValue(field, form)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Editable (Story 5.2): radio groups in fieldsets and a labelled number field. */
function EditableFields({
  content,
  form,
  onChange,
}: {
  content: RiskCheckFormContent;
  form: ScenarioForm;
  onChange: (form: ScenarioForm) => void;
}) {
  return (
    <div className="flex flex-col gap-5" data-testid="risk-check-form">
      {content.fields.map((field) => {
        const value = valueOf(form, field.key);
        if (field.kind === "number") {
          const helpId = `help-${field.key}`;
          return (
            <div key={field.key} className="flex flex-col gap-1">
              <label htmlFor={`field-${field.key}`} className="text-label">
                {field.question}
              </label>
              <span id={helpId} className="text-meta text-ink-secondary">
                {field.help}
              </span>
              <input
                id={`field-${field.key}`}
                type="number"
                inputMode="decimal"
                min={1}
                aria-describedby={helpId}
                value={typeof value === "number" ? value : ""}
                onChange={(event) => {
                  const next = { ...form };
                  if (event.target.value === "") delete next[field.key];
                  else next[field.key] = Number(event.target.value);
                  onChange(next);
                }}
                className="min-h-tap-min w-40 rounded-md border-2 border-ink bg-surface px-3 text-body text-ink"
              />
              {diameterMissing(form) && (
                <span className="text-meta text-signal-text">
                  {DIAMETER_MISSING_TEXT}
                </span>
              )}
            </div>
          );
        }
        return (
          <fieldset key={field.key} className="flex flex-col gap-2">
            <legend className="text-label text-ink">{field.question}</legend>
            <span className="text-meta text-ink-secondary">{field.help}</span>
            <div className="flex flex-wrap gap-3">
              {field.choices.map((choice) => (
                <label
                  key={String(choice.value)}
                  className="inline-flex min-h-tap-min items-center gap-2 text-body"
                >
                  <input
                    type="radio"
                    name={`field-${field.key}`}
                    checked={value === choice.value}
                    onChange={() =>
                      onChange({ ...form, [field.key]: choice.value })
                    }
                  />
                  {choice.label}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

/**
 * The photo slot (FR-11). Demo scenarios have no photo yet (#69): the slot says
 * so, and the text alternative is there in both cases.
 */
function PhotoSlot({ scenario }: { scenario: Scenario }) {
  const alt = `Bilde til testscenario ${scenario.number}: ${scenario.title}`;
  const image = scenario.images[0];
  return (
    <figure
      data-testid="photo-slot"
      className="flex flex-col gap-2 rounded-md border-2 border-dashed border-ink-secondary p-4"
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- a stored demo photo, shown as is
        <img
          src={`/content/test-scenarios/${scenario.id}/${image}`}
          alt={alt}
          className="max-h-72 w-full rounded-sm object-contain"
        />
      ) : (
        <>
          <p className="text-body text-ink">
            Ingen bildefil for dette scenarioet.
          </p>
          <p className="text-meta text-ink-secondary">{alt}</p>
        </>
      )}
    </figure>
  );
}

/**
 * S8, the Risk-Check Form (FR-11, UX-DR19): the fixed questions, the photo
 * slot, the plan text and "Send". In Demo Mode it is pre-filled and read-only;
 * `editable` is for Story 5.2, where "Send" waits for the diameter.
 */
export function RiskCheckForm({
  content,
  form,
  scenario,
  editable,
  onChange,
  onSend,
  photo,
  plan,
  intro,
  sendBlocked = false,
}: {
  content: RiskCheckFormContent;
  form: ScenarioForm;
  /** The Demo Mode scenario; the live form has none and passes `photo` and `plan`. */
  scenario?: Scenario;
  editable: boolean;
  onChange?: (form: ScenarioForm) => void;
  onSend: () => void;
  /** Replaces the scenario's photo slot (live: the one-photo picker). */
  photo?: ReactNode;
  /** Replaces the scenario's read-only plan text (live: the plan field). */
  plan?: ReactNode;
  /** Shown under the heading, before the questions (live: the privacy notice). */
  intro?: ReactNode;
  /** Holds "Send" back for a reason other than the diameter (live: photo being prepared). */
  sendBlocked?: boolean;
}) {
  const sendDisabled = editable && (diameterMissing(form) || sendBlocked);
  return (
    <section
      aria-labelledby="risk-check-heading"
      className="flex flex-col gap-5"
    >
      <h2 id="risk-check-heading" className="font-serif text-heading-2">
        Risikosjekk
      </h2>
      {intro}
      {editable ? (
        <EditableFields
          content={content}
          form={form}
          onChange={onChange ?? (() => {})}
        />
      ) : (
        <ReadOnlyFields content={content} form={form} />
      )}
      {photo ?? (scenario && <PhotoSlot scenario={scenario} />)}
      {plan ?? (
        <div className="flex flex-col gap-1">
          <h3 className="text-label text-ink">Planen din</h3>
          <p data-testid="plan-text" className="text-body text-ink">
            {scenario?.planText.trim() || "Ingen plan skrevet."}
          </p>
        </div>
      )}
      <div>
        <Button onClick={onSend} disabled={sendDisabled}>
          Send
        </Button>
      </div>
    </section>
  );
}
