"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ProgressStump } from "@/components/stump";
import { Button, ButtonLink } from "@/components/ui";
import { knotRows, resultMemory, type Grade } from "@/lib/quiz";

type Props = {
  grade: Grade;
  /** Course steps in `order`: ring 1 first. */
  steps: { id: string; title: string }[];
  /** "Prøv igjen": a new attempt. */
  onRetry: () => void;
  /** "Tilbake til Innhold" (a pass). */
  onDone: () => void;
};

/**
 * S5, the result of an attempt (Story 3.4, FR-7, FR-8). The score and verdict
 * come first, then the Stump with knots on the rings of the missed steps and
 * one row per missed question and step. The grade is held in memory only.
 */
export function QuizResult({ grade, steps, onRetry, onDone }: Props) {
  const rows = knotRows(grade, steps);
  const missedNumbers = new Set(grade.missed.map((m) => m.number));
  const segments = Array.from({ length: grade.total }, (_, i) =>
    missedNumbers.has(i + 1) ? ("wrong" as const) : ("right" as const),
  );
  const knotIndexes = [...new Set(rows.map((row) => row.ring - 1))];
  const first = rows[0];
  const passed = grade.passed;
  // Focus the score once, when the result opens (not on every re-render).
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex flex-col items-start gap-5" data-testid="quiz-result">
      <div className="flex flex-col gap-2">
        <h2
          id="quiz-result-score"
          className="font-serif text-display text-ink"
          tabIndex={-1}
          aria-describedby="quiz-result-verdict"
          ref={heading}
        >
          {grade.score} av {grade.total}
        </h2>
        <p
          id="quiz-result-verdict"
          className="text-body font-semibold text-ink"
        >
          {passed ? "Quiz bestått." : "Ikke bestått. Kravet er 19 av 20."}
        </p>
        {passed && (
          <p className="max-w-reading text-body text-ink-secondary">
            Bestått quiz er ikke et kursbevis og ingen godkjenning.
          </p>
        )}
      </div>

      <div className="flex w-full max-w-[200px] justify-center self-center lg:self-start">
        <ProgressStump
          stepIds={steps.map((step) => step.id)}
          size="full"
          caption="hidden"
          knots={knotIndexes}
          attempt={{ segments, passed }}
        />
      </div>

      {rows.length > 0 && (
        <section className="flex w-full max-w-reading flex-col gap-2">
          <h3 className="font-serif text-heading-2 text-ink">
            {passed ? "Les igjen om du vil" : "Det du bommet på"}
          </h3>
          <ul role="list" className="flex flex-col">
            {rows.map((row) => (
              <li key={`${row.stepId}-${row.question}`}>
                <Link
                  href={`/kurs/${row.stepId}`}
                  onClick={() => resultMemory.startReread(row.stepId)}
                  className="flex min-h-tap-min items-center justify-between gap-3 border-b border-bark-light py-2 text-body text-ink"
                >
                  <span>
                    Ring {row.ring} · {row.topic} · Spørsmål {row.question}
                  </span>
                  <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {passed ? (
        <div className="flex flex-col items-start gap-3">
          <ButtonLink href="/felthjelper">Gå til Felthjelperen</ButtonLink>
          <Button variant="secondary" onClick={onDone}>
            Tilbake til Innhold
          </Button>
          <Button variant="secondary" onClick={onRetry}>
            Ta quizen på nytt
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <div className="flex flex-col items-start gap-1">
            <Button onClick={onRetry}>Prøv igjen</Button>
            <p className="text-meta text-ink-secondary">
              Ca. halvparten av spørsmålene byttes ut.
            </p>
          </div>
          {first && (
            <ButtonLink
              variant="secondary"
              href={`/kurs/${first.stepId}`}
              onClick={() => resultMemory.startReread(first.stepId)}
            >
              Les ring {first.ring} først
            </ButtonLink>
          )}
        </div>
      )}
    </div>
  );
}
