"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useState, type ReactNode } from "react";

import { IconBadge } from "@/components/ui";
import { useRecentlyFinished } from "@/lib/motion";
import {
  fieldHelperUnlocked,
  quizUnlocked,
  stepStatus,
  useProgress,
  type Progress,
  type StepStatus,
} from "@/lib/progress";

export type ContentsStep = { id: string; title: string };

const LOCKED_NOTE = "Ta stegene i rekkefølge.";

/**
 * The Contents list on /kurs (S1, UX-DR6): one row per step, in order. Done
 * and current rows open their step; a locked row opens nothing and shows
 * "Ta stegene i rekkefølge." under itself.
 */
export function ContentsList({
  steps,
  onHighlight,
}: {
  steps: ContentsStep[];
  onHighlight?: (index: number | null) => void;
}) {
  const progress = useProgress();
  const finished = useRecentlyFinished();
  const [noteFor, setNoteFor] = useState<string | null>(null);
  // Counts taps, so a repeat tap on the same row replaces the note's text
  // node and screen readers announce it again.
  const [noteKey, setNoteKey] = useState(0);

  // The route stays mounted but hidden after navigation (Activity), so clear
  // the note when it is hidden: coming back shows a clean list.
  useLayoutEffect(() => () => setNoteFor(null), []);

  return (
    <ContentsListView
      steps={steps}
      progress={progress}
      finishedId={finished}
      noteFor={noteFor}
      noteKey={noteKey}
      onLockedTap={(id) => {
        setNoteFor(id);
        setNoteKey((key) => key + 1);
      }}
      onHighlight={onHighlight}
    />
  );
}

export function ContentsListView({
  steps,
  progress,
  noteFor,
  noteKey = 0,
  finishedId = null,
  onLockedTap,
  onHighlight,
}: {
  steps: ContentsStep[];
  /** null until storage is read: rows without state, not interactive. */
  progress: Progress | null;
  /** The locked row that was tapped last. */
  noteFor: string | null;
  /** Changes on every tap; keys the note's text so a repeat is announced. */
  noteKey?: number;
  /** The step finished a moment ago: its tick draws in (Story 2.7). */
  finishedId?: string | null;
  onLockedTap?: (id: string) => void;
  /**
   * Pointer over or focus on row `index` (0-based), and null when it leaves,
   * so the Stump can outline that ring. Rows without state get none.
   */
  onHighlight?: (index: number | null) => void;
}) {
  const ids = steps.map((step) => step.id);
  const noteIdBase = useId();
  const highlight = (index: number) =>
    onHighlight
      ? {
          onMouseEnter: () => onHighlight(index),
          onFocus: () => onHighlight(index),
          onMouseLeave: () => onHighlight(null),
          onBlur: () => onHighlight(null),
        }
      : {};

  return (
    // role="list": Safari drops list semantics when list-style is none.
    <ol role="list" className="flex flex-col">
      {steps.map((step, index) => {
        const status = progress && stepStatus(progress, ids, step.id);
        const content = (
          <RowContent
            n={index + 1}
            title={step.title}
            status={status}
            drawTick={step.id === finishedId}
          />
        );

        if (status === "locked") {
          const noteId = `${noteIdBase}-${index}`;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-describedby={noteId}
                onClick={() => onLockedTap?.(step.id)}
                className={`${rowClass} cursor-pointer`}
                {...highlight(index)}
              >
                {content}
              </button>
              <p
                id={noteId}
                aria-live="polite"
                className="pl-8 text-meta text-ink"
              >
                {noteFor === step.id && (
                  <span key={noteKey}>{LOCKED_NOTE}</span>
                )}
              </p>
            </li>
          );
        }

        return (
          <li key={step.id}>
            {status === null ? (
              <div className={rowClass}>{content}</div>
            ) : (
              <Link
                href={`/kurs/${step.id}`}
                className={rowClass}
                {...highlight(index)}
              >
                {content}
              </Link>
            )}
          </li>
        );
      })}
      <BarkRow
        state={
          progress ? (quizUnlocked(progress, ids) ? "open" : "locked") : null
        }
      />
      <CoreRow
        state={
          progress ? (fieldHelperUnlocked(progress) ? "open" : "locked") : null
        }
      />
    </ol>
  );
}

/**
 * The last row (Story 3.2): the bark, "Barken: quizen". Locked or open from
 * `quizUnlocked`; both open /quiz, which shows the lock state when locked.
 */
function BarkRow({ state }: { state: "open" | "locked" | null }) {
  const content = (
    <>
      <span className="flex w-5 shrink-0 self-center justify-center">
        {state === "locked" && <IconBadge kind="lock" label="låst" />}
      </span>
      <span aria-hidden="true" className="w-6 shrink-0" />
      <span className="min-w-0 text-title">Barken: quizen</span>
      <span
        aria-hidden="true"
        className="min-w-0 flex-1 basis-4 self-center border-b border-dotted border-bark-light"
      />
      {state === "open" && (
        <span className="font-hand text-hand text-moss-deep">åpen</span>
      )}
      {state === "locked" && <span className="text-meta">Låst</span>}
    </>
  );
  return (
    <li>
      {state === null ? (
        <div className={rowClass}>{content}</div>
      ) : (
        <Link href="/quiz" className={rowClass}>
          {content}
        </Link>
      )}
    </li>
  );
}

/**
 * The row after the bark (Story 4.4): the core, "Kjernen: felthjelperen".
 * Locked or open from `fieldHelperUnlocked`; both open /felthjelper, which
 * shows the lock state when locked.
 */
function CoreRow({ state }: { state: "open" | "locked" | null }) {
  const content = (
    <>
      <span className="flex w-5 shrink-0 self-center justify-center">
        {state === "locked" && <IconBadge kind="lock" label="låst" />}
      </span>
      <span aria-hidden="true" className="w-6 shrink-0" />
      <span className="min-w-0 text-title">Kjernen: felthjelperen</span>
      <span
        aria-hidden="true"
        className="min-w-0 flex-1 basis-4 self-center border-b border-dotted border-bark-light"
      />
      {state === "open" && (
        <span className="font-hand text-hand text-moss-deep">åpen</span>
      )}
      {state === "locked" && <span className="text-meta">Låst</span>}
    </>
  );
  return (
    <li>
      {state === null ? (
        <div className={rowClass}>{content}</div>
      ) : (
        <Link href="/felthjelper" className={rowClass}>
          {content}
        </Link>
      )}
    </li>
  );
}

const rowClass =
  "flex min-h-tap-min w-full flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md py-2 text-left text-ink no-underline";

function RowContent({
  n,
  title,
  status,
  drawTick,
}: {
  n: number;
  title: string;
  status: StepStatus | null;
  drawTick: boolean;
}) {
  return (
    <>
      <span className="flex w-5 shrink-0 self-center justify-center">
        <Gutter status={status} drawTick={drawTick} />
      </span>
      <span aria-hidden="true" className="w-6 shrink-0 font-serif text-number">
        {n}
      </span>
      <span className="min-w-0 text-title">{title}</span>
      <span
        aria-hidden="true"
        className="min-w-0 flex-1 basis-4 self-center border-b border-dotted border-bark-light"
      />
      <span className="text-label">Ring {n}</span>
      <StateWord status={status} />
    </>
  );
}

function Gutter({
  status,
  drawTick,
}: {
  status: StepStatus | null;
  drawTick: boolean;
}): ReactNode {
  if (status === "done")
    return <IconBadge kind="tick" label="ferdig" draw={drawTick} />;
  if (status === "current") return <Bookmark />;
  if (status === "locked") return <IconBadge kind="lock" label="låst" />;
  return null;
}

function StateWord({ status }: { status: StepStatus | null }): ReactNode {
  if (status === "done") {
    return <span className="text-meta text-moss-deep">Les igjen</span>;
  }
  if (status === "current") {
    return (
      <span className="font-hand text-hand text-moss-deep">du er her</span>
    );
  }
  return null;
}

/** The moss bookmark ribbon on the current row. "du er her" says it in words. */
function Bookmark() {
  return (
    <svg
      viewBox="0 0 14 20"
      width={14}
      height={20}
      aria-hidden="true"
      className="inline-block shrink-0"
    >
      <path d="M1 0h12v19l-6-4.5L1 19z" className="fill-moss" />
    </svg>
  );
}
