"use client";

import { useEffect, useRef, useState } from "react";

import { SourceLink } from "@/components/content";
import { Button, IconBadge, LiveRegion } from "@/components/ui";
import type { Question, Source } from "@/lib/content/schemas";
import { isCorrect, type Answer } from "@/lib/quiz";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

type Props = {
  question: Question;
  /** 1-based place in the attempt. */
  number: number;
  total: number;
  /** The question's sources, in `sourceIds` order. */
  sources: Source[];
  /** Called once, when "Svar" is tapped. */
  onAnswer: (answer: Answer) => void;
  /** "Neste spørsmål", or "Se resultatet" on the last question. */
  onNext: () => void;
};

/**
 * One question (Story 3.3, UX-DR10, UX-DR12, UX-DR13). The heading takes focus
 * on mount. The answer can change until "Svar"; after it everything is locked
 * and the feedback shows right and wrong with a tick or cross and a word, plus
 * the explanation and the source. Keyed by question id by the caller.
 */
export function QuestionView(props: Props) {
  const { question, number, total } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className="flex flex-col gap-4" aria-labelledby="question-title">
      <h2
        id="question-title"
        ref={heading}
        tabIndex={-1}
        className="font-serif text-heading-2 text-ink focus:outline-none"
      >
        Spørsmål {number} av {total}
      </h2>
      <p className="max-w-reading text-body">{question.stem}</p>
      {question.type === "multiple-choice" ? (
        <ChoiceQuestion {...props} question={question} />
      ) : (
        <OrderQuestion {...props} question={question} />
      )}
    </section>
  );
}

type Typed<T extends Question["type"]> = Omit<Props, "question"> & {
  question: Extract<Question, { type: T }>;
};

function Feedback({
  right,
  question,
  sources,
  onNext,
  isLast,
  children,
}: {
  right: boolean;
  question: Question;
  sources: Source[];
  onNext: () => void;
  isLast: boolean;
  children?: React.ReactNode;
}) {
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    next.current?.focus();
  }, []);
  return (
    <div className="flex flex-col items-start gap-3">
      {/* Seen, not read. The question's polite region sits just before this
          block and is mounted empty with the question, so the verdict is a
          change to it and is read once, and browsing finds it in this place.
          Its text says at least what this line says. */}
      <p
        aria-hidden="true"
        className="flex items-center gap-2 text-title text-ink"
      >
        <IconBadge kind={right ? "tick" : "cross"} label="" />
        <span>{right ? "Riktig." : "Feil svar."}</span>
      </p>
      {children}
      <p className="max-w-reading text-body">{question.explanation}</p>
      <ul className="flex flex-col">
        {sources.map((source) => (
          <li key={source.id}>
            <SourceLink source={source} />
          </li>
        ))}
      </ul>
      <Button ref={next} onClick={onNext}>
        {isLast ? "Se resultatet" : "Neste spørsmål"}
      </Button>
    </div>
  );
}

function ChoiceQuestion({
  question,
  number,
  total,
  sources,
  onAnswer,
  onNext,
}: Typed<"multiple-choice">) {
  const [selected, setSelected] = useState<string | null>(null);
  const [committed, setCommitted] = useState(false);

  function commit() {
    if (selected === null) return;
    setCommitted(true);
    onAnswer(selected);
  }

  const right = committed && selected !== null && isCorrect(question, selected);
  const correctIndex = question.options.findIndex(
    (o) => o.id === question.correct,
  );

  return (
    <>
      <fieldset className="flex min-w-0 flex-col gap-3" disabled={committed}>
        <legend className="sr-only">Svaralternativer</legend>
        {question.options.map((option, i) => {
          const isCorrectOption = option.id === question.correct;
          const isWrongPick = committed && selected === option.id && !right;
          // DESIGN.md answer-option: after answering, moss fill + tick for the
          // correct one (on-moss text, 6.0:1), bark border + cross for a wrong pick.
          const filled = committed && isCorrectOption;
          const look = filled
            ? "border-moss bg-moss text-on-moss"
            : `bg-surface ${
                committed
                  ? isWrongPick
                    ? "border-bark"
                    : "border-bark-light"
                  : selected === option.id
                    ? "border-moss"
                    : "border-bark-light"
              }`;
          return (
            <label
              key={option.id}
              className={`flex min-h-tap-min cursor-pointer flex-wrap items-start gap-x-3 gap-y-1 rounded-md border-2 px-4 py-3 ${look}`}
            >
              <input
                type="radio"
                name={`answer-${question.id}`}
                value={option.id}
                checked={selected === option.id}
                onChange={() => setSelected(option.id)}
                className="mt-1 size-5 accent-moss"
              />
              <span className="font-semibold">{LETTERS[i]}</span>
              <span className="min-w-[10ch] flex-1">{option.text}</span>
              {filled && (
                <span className="flex items-center gap-1 text-label text-on-moss">
                  <IconBadge kind="tick" label="" />
                  Riktig svar
                </span>
              )}
              {isWrongPick && (
                <span className="flex items-center gap-1 text-label text-bark">
                  <IconBadge kind="cross" label="" />
                  Ditt svar
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      {!committed && (
        <Button onClick={commit} disabled={selected === null}>
          Svar
        </Button>
      )}
      {/* Before the feedback: the verdict's place in the reading order. */}
      <LiveRegion>
        {committed
          ? right
            ? "Riktig."
            : `Feil svar. Riktig svar er ${LETTERS[correctIndex]}.`
          : ""}
      </LiveRegion>
      {committed && (
        <Feedback
          right={right}
          question={question}
          sources={sources}
          onNext={onNext}
          isLast={number === total}
        />
      )}
    </>
  );
}

function OrderQuestion({
  question,
  number,
  total,
  sources,
  onAnswer,
  onNext,
}: Typed<"order">) {
  const [order, setOrder] = useState<string[]>(() =>
    question.options.map((o) => o.id),
  );
  const [committed, setCommitted] = useState(false);
  const [moved, setMoved] = useState("");
  const focusTarget = useRef<string | null>(null);
  const list = useRef<HTMLOListElement>(null);

  const text = (id: string) =>
    question.options.find((o) => o.id === id)?.text ?? id;

  useEffect(() => {
    if (focusTarget.current === null) return;
    list.current
      ?.querySelector<HTMLElement>(`[data-focus="${focusTarget.current}"]`)
      ?.focus();
    focusTarget.current = null;
  }, [order]);

  function move(index: number, by: -1 | 1) {
    const target = index + by;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    // Keep focus on the button that was used; at the end, on the other one.
    const atEnd = by === -1 ? target === 0 : target === order.length - 1;
    const direction = atEnd
      ? by === -1
        ? "down"
        : "up"
      : by === -1
        ? "up"
        : "down";
    focusTarget.current = `${next[target]}-${direction}`;
    setMoved(
      `${text(next[target])}: flyttet til plass ${target + 1} av ${order.length}.`,
    );
    setOrder(next);
  }

  function commit() {
    setCommitted(true);
    onAnswer(order);
  }

  const right = committed && isCorrect(question, order);

  return (
    <>
      <ol ref={list} className="flex flex-col gap-3">
        {order.map((id, i) => {
          const rowRight = committed && id === question.correct[i];
          return (
            <li
              key={id}
              className={`flex flex-wrap items-start gap-x-3 gap-y-1 rounded-md border-2 bg-surface px-4 py-3 ${
                committed
                  ? rowRight
                    ? "border-moss bg-meadow/40"
                    : "border-bark"
                  : "border-bark-light"
              }`}
            >
              <span aria-hidden="true" className="text-bark-light">
                ⠿
              </span>
              <span className="font-semibold">{i + 1}.</span>
              <span className="min-w-[10ch] flex-1">{text(id)}</span>
              {committed ? (
                <span
                  className={`flex items-center gap-1 text-label ${rowRight ? "text-moss-deep" : "text-bark"}`}
                >
                  <IconBadge kind={rowRight ? "tick" : "cross"} label="" />
                  {rowRight ? "Riktig plass" : "Feil plass"}
                </span>
              ) : (
                <span className="flex gap-1">
                  <MoveButton
                    focusKey={`${id}-up`}
                    label={`Flytt opp: ${text(id)}`}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    ▲
                  </MoveButton>
                  <MoveButton
                    focusKey={`${id}-down`}
                    label={`Flytt ned: ${text(id)}`}
                    disabled={i === order.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    ▼
                  </MoveButton>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!committed && <Button onClick={commit}>Svar</Button>}
      {/* Before the feedback: the verdict's place in the reading order. */}
      <LiveRegion>
        {committed
          ? right
            ? "Riktig rekkefølge."
            : "Feil rekkefølge. Riktig rekkefølge står under."
          : moved}
      </LiveRegion>
      {committed && (
        <Feedback
          right={right}
          question={question}
          sources={sources}
          onNext={onNext}
          isLast={number === total}
        >
          <div className="flex flex-col gap-2">
            <p className="text-label">Riktig rekkefølge:</p>
            <ol className="flex list-decimal flex-col gap-2 pl-6">
              {question.correct.map((id) => (
                <li key={id}>{text(id)}</li>
              ))}
            </ol>
          </div>
        </Feedback>
      )}
    </>
  );
}

function MoveButton({
  focusKey,
  label,
  disabled,
  onClick,
  children,
}: {
  focusKey: string;
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      data-focus={focusKey}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-tap-min min-w-tap-min items-center justify-center rounded-md border-2 border-ink text-ink hover:bg-ground disabled:opacity-40"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
