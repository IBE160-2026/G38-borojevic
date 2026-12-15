"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { holdProgress, releaseOutcome } from "./hold";

const SIZE = 112;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const isHoldKey = (key: string) => key === " " || key === "Enter";

/**
 * The Hold-ring (S7, UX-DR16): a 112 px button that fills over 2 s while it is
 * held by pointer, or by Space or Enter. Releasing early empties it; a tap
 * shows `hint`. Only a completed hold calls `onConfirm`. There is no click
 * handler, so nothing else can confirm. `onAnnounce` gets the 50 % text.
 */
export function HoldRing({
  label,
  hint,
  halfway,
  onConfirm,
  onAnnounce,
}: {
  label: string;
  hint: string;
  halfway: string;
  onConfirm: () => void;
  onAnnounce: (text: string) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [tapped, setTapped] = useState(false);
  const startedAt = useRef<number | null>(null);
  const frame = useRef(0);
  const finished = useRef(false);
  const halfSaid = useRef(false);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Tab switched or phone locked mid-hold (#25, 4.4): frames stop while the
  // page is hidden, but performance.now() runs on, so the first frame back
  // would see 2 s passed and confirm a hold nobody made. Drop the hold
  // instead, without the tap hint and without confirming.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== "hidden") return;
      if (startedAt.current === null) return;
      cancelAnimationFrame(frame.current);
      startedAt.current = null;
      setProgress(0);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  function begin() {
    if (startedAt.current !== null || finished.current) return;
    startedAt.current = performance.now();
    halfSaid.current = false;
    // Clear the live region so a second attempt announces "Halvveis." again.
    onAnnounce("");
    setTapped(false);
    const step = () => {
      const from = startedAt.current;
      if (from === null) return;
      const value = holdProgress(performance.now() - from);
      setProgress(value);
      if (value >= 0.5 && !halfSaid.current) {
        halfSaid.current = true;
        onAnnounce(halfway);
      }
      if (value >= 1) {
        startedAt.current = null;
        finished.current = true;
        onConfirm();
        return;
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  function end() {
    const from = startedAt.current;
    if (from === null) return;
    cancelAnimationFrame(frame.current);
    startedAt.current = null;
    setProgress(0);
    const outcome = releaseOutcome(performance.now() - from);
    if (outcome === "tap") setTapped(true);
    // Released after 2 s but before the next frame ran: the hold was complete.
    if (outcome === "confirm" && !finished.current) {
      finished.current = true;
      setProgress(1);
      onConfirm();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!isHoldKey(event.key)) return;
    // No native click from Space or Enter: only a hold counts.
    event.preventDefault();
    if (!event.repeat) begin();
  }

  function onKeyUp(event: KeyboardEvent) {
    if (!isHoldKey(event.key)) return;
    event.preventDefault();
    end();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        data-testid="hold-ring"
        className="relative inline-flex size-28 cursor-pointer touch-none items-center justify-center rounded-full bg-surface text-label text-ink ring-2 ring-ink select-none focus-visible:outline-offset-4"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          begin();
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={end}
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          width={SIZE}
          height={SIZE}
          aria-hidden="true"
          focusable="false"
          className="absolute inset-0"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            className="stroke-path-sand"
          />
          <circle
            data-testid="hold-ring-fill"
            data-progress={progress.toFixed(2)}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="butt"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            className="stroke-ochre"
          />
        </svg>
        <span className="relative">{label}</span>
      </button>
      <p
        role="status"
        aria-live="polite"
        data-testid="hold-hint"
        className="min-h-6 text-label text-ink"
      >
        {tapped ? hint : ""}
      </p>
    </div>
  );
}
