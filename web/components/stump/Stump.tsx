import type { RingState } from "@/lib/progress";

// Story 2.4 (FR-3, UX-DR5, DR3): the stump seen from above. One ring per
// Course Step, ring 1 next to the core, the bark outermost. Status only: no
// focus, no role, no handlers, no link. The drawing is aria-hidden; one text
// element says the same thing in words.

/** The Quiz layer (the bark): locked, or open as 20 segments (Story 3.2). */
export type StumpQuiz = { status: "locked" | "open" };
/** The Field Helper layer (the core). Epic 4 adds its states here. */
export type StumpFieldHelper = { status: "locked" };

export type StumpProps = {
  /** One state per course step, ring 1 (innermost) first. */
  rings: readonly RingState[];
  quiz?: StumpQuiz;
  fieldHelper?: StumpFieldHelper;
  size?: "full" | "mini";
  /** "hidden": the text equivalent is screen-reader only. Mini is always hidden. */
  caption?: "visible" | "hidden";
  /** 0-based ring index to outline, or null. */
  highlightedRing?: number | null;
  /** Progress is not read yet: every ring open, no current ring, no text. */
  pending?: boolean;
  /** The current ring fades in (a step has just opened). */
  brightenCurrent?: boolean;
};

const LOCKED = { status: "locked" } as const;

const quizText: Record<StumpQuiz["status"], string> = {
  locked: "Quiz låst.",
  open: "Quiz åpen.",
};
const fieldHelperText: Record<StumpFieldHelper["status"], string> = {
  locked: "Felthjelper låst.",
};

// Geometry in a 200 × 200 viewBox, centre 100 (spec Design Notes).
const C = 100;
const CORE_R = 22;
const RINGS_IN = 24;
const RINGS_OUT = 84;
const BARK_R = 92;
/** An open bark is this many segments, one per quiz question. */
export const BARK_SEGMENTS = 20;
const SEGMENT_GAP_DEG = 4;

/** Done rings alternate so neighbours stay distinct (DESIGN.md stump). */
const DONE_FILLS = ["fill-meadow", "fill-meadow-deep", "fill-path-sand"];

const round = (n: number) => Math.round(n * 1000) / 1000;

/** A full circle as two arcs, so two of them make an even-odd annulus. */
function circlePath(r: number) {
  const radius = round(r);
  return `M${round(C - r)} ${C}A${radius} ${radius} 0 1 0 ${round(C + r)} ${C}A${radius} ${radius} 0 1 0 ${round(C - r)} ${C}Z`;
}

function annulus(inner: number, outer: number) {
  return `${circlePath(outer)}${circlePath(inner)}`;
}

/** The bark's circle as BARK_SEGMENTS arcs with a small gap between them. */
function barkSegmentPaths(): string[] {
  const step = 360 / BARK_SEGMENTS;
  const point = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return `${round(C + BARK_R * Math.cos(rad))} ${round(C + BARK_R * Math.sin(rad))}`;
  };
  return Array.from({ length: BARK_SEGMENTS }, (_, i) => {
    const from = i * step + SEGMENT_GAP_DEG / 2;
    const to = (i + 1) * step - SEGMENT_GAP_DEG / 2;
    return `M${point(from)}A${BARK_R} ${BARK_R} 0 0 1 ${point(to)}`;
  });
}

/** Draw order: open, done, current, so outlines that matter sit on top. */
const LAYER: Record<RingState, number> = { open: 0, done: 1, current: 2 };

export function Stump({
  rings,
  quiz = LOCKED,
  fieldHelper = LOCKED,
  size = "full",
  caption = "hidden",
  highlightedRing = null,
  pending = false,
  brightenCurrent = false,
}: StumpProps) {
  const mini = size === "mini";
  const states: RingState[] = pending ? rings.map(() => "open") : [...rings];
  const total = states.length;
  const filled = states.filter((state) => state === "done").length;
  const width = total > 0 ? (RINGS_OUT - RINGS_IN) / total : 0;
  const ringPath = (index: number) =>
    annulus(RINGS_IN + index * width, RINGS_IN + (index + 1) * width);
  const highlighted =
    highlightedRing !== null && highlightedRing >= 0 && highlightedRing < total
      ? highlightedRing
      : null;

  const drawOrder = states
    .map((state, index) => ({ state, index }))
    .sort((a, b) => LAYER[a.state] - LAYER[b.state] || a.index - b.index);

  const stroke = { vectorEffect: "non-scaling-stroke" } as const;

  function ringProps(state: RingState, index: number) {
    if (state === "done") {
      return {
        className: `motion-fill ${DONE_FILLS[index % DONE_FILLS.length]}`,
      };
    }
    if (state === "current") {
      // Mini: a ring can be under 1 px wide at 32 px, so the ink outline
      // goes under the fill and only shows outside the ring's edges.
      return {
        className: `motion-fill fill-ochre stroke-ink${brightenCurrent ? " motion-brighten" : ""}`,
        strokeWidth: mini ? 1 : 2,
        ...(mini ? { paintOrder: "stroke" } : {}),
        ...stroke,
      };
    }
    return mini
      ? { className: "motion-fill fill-surface" }
      : {
          className: "motion-fill fill-surface stroke-bark-light",
          strokeWidth: 1.5,
          strokeDasharray: "4 3",
          ...stroke,
        };
  }

  const count = `${filled} av ${total} ringer er fylt`;
  const layers = `${quizText[quiz.status]} ${fieldHelperText[fieldHelper.status]}`;
  const showCaption = !mini && caption === "visible";

  return (
    <div
      data-testid="stump"
      data-size={size}
      data-pending={pending ? "true" : undefined}
      className={
        mini
          ? "inline-flex shrink-0 items-center"
          : "flex w-full max-w-[320px] flex-col items-center gap-2"
      }
    >
      <svg
        viewBox={mini ? "12 12 176 176" : "0 0 200 200"}
        aria-hidden="true"
        focusable="false"
        className={mini ? "block size-8" : "block aspect-square w-full"}
        {...(mini ? { width: 32, height: 32 } : {})}
      >
        {!mini && quiz.status === "open" && (
          <g data-part="bark" data-state="open">
            {barkSegmentPaths().map((d, i) => (
              <path
                key={i}
                data-segment={i + 1}
                d={d}
                fill="none"
                className="stroke-bark-light"
                strokeWidth={4}
              />
            ))}
          </g>
        )}
        {!mini && quiz.status === "locked" && (
          <circle
            data-part="bark"
            cx={C}
            cy={C}
            r={BARK_R}
            className="fill-none stroke-bark-light"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            {...stroke}
          />
        )}
        {drawOrder.map(({ state, index }) => (
          <path
            key={index}
            data-ring={index + 1}
            data-state={state}
            data-highlighted={index === highlighted ? "true" : undefined}
            d={ringPath(index)}
            fillRule="evenodd"
            {...ringProps(state, index)}
          />
        ))}
        {mini && total > 0 && (
          <circle
            data-part="edge"
            cx={C}
            cy={C}
            r={RINGS_OUT}
            className="fill-none stroke-ink"
            strokeWidth={1}
            {...stroke}
          />
        )}
        {highlighted !== null && (
          <path
            data-part="highlight"
            d={ringPath(highlighted)}
            fillRule="evenodd"
            className="fill-none stroke-moss-deep"
            strokeWidth={3}
            {...stroke}
          />
        )}
        <circle
          data-part="core"
          cx={C}
          cy={C}
          r={CORE_R}
          className="fill-bark"
        />
        {!mini && <CorePadlock />}
      </svg>
      {pending ? (
        // Keeps the caption line's height so nothing jumps once it is read. A
        // non-breaking space: a line with only a collapsible space has no height.
        showCaption && (
          <p aria-hidden="true" className="text-label">
            {"\u00a0"}
          </p>
        )
      ) : showCaption ? (
        <p className="text-center text-label text-ink-secondary">
          <span>{count}</span>
          <span className="sr-only">. {layers}</span>
        </p>
      ) : (
        <p className="sr-only">
          {count}. {layers}
        </p>
      )}
    </div>
  );
}

/** IconBadge's padlock (shackle + ochre body), scaled into the core. */
function CorePadlock() {
  return (
    <g data-part="padlock" transform="translate(88 87) scale(1.2)">
      <path
        d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9"
        fill="none"
        strokeWidth="2"
        className="stroke-ink"
      />
      <rect
        x="4"
        y="9"
        width="12"
        height="9"
        rx="2"
        strokeWidth="1.5"
        className="fill-ochre stroke-ink"
      />
    </g>
  );
}
