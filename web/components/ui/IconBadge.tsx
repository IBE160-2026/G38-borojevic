type Kind = "tick" | "cross" | "warn" | "lock";

const defaultLabels: Record<Kind, string> = {
  tick: "Fullført",
  cross: "Feil",
  warn: "Advarsel",
  lock: "Låst",
};

/**
 * Small icon with an accessible name, so state is never color alone.
 * Tick and cross sit on rounded squares (rounded.sm): circles are reserved
 * for the stump, the DEMO pill and the hold-ring.
 */
export function IconBadge({
  kind,
  label,
  className = "",
  size = 20,
  draw = false,
}: {
  kind: Kind;
  /** Accessible name. Pass "" when a visible word next to it already says it. */
  label?: string;
  className?: string;
  size?: number;
  /** Tick only: draw the check in (Story 2.7). Reduced motion shows it at once. */
  draw?: boolean;
}) {
  const name = label ?? defaultLabels[kind];
  const a11y = name
    ? { role: "img" as const, "aria-label": name }
    : { "aria-hidden": true as const };
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className={`inline-block shrink-0 ${className}`.trim()}
      {...a11y}
    >
      {kind === "tick" && (
        <>
          <rect
            x="1"
            y="1"
            width="18"
            height="18"
            rx="4"
            className="fill-moss"
          />
          <path
            d="M5.5 10.5l3 3 6-7"
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`stroke-on-moss${draw ? " motion-tick" : ""}`}
          />
        </>
      )}
      {kind === "cross" && (
        <>
          <rect
            x="1"
            y="1"
            width="18"
            height="18"
            rx="4"
            className="fill-bark"
          />
          <path
            d="M6.5 6.5l7 7M13.5 6.5l-7 7"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="stroke-on-moss"
          />
        </>
      )}
      {kind === "warn" && (
        <>
          <path
            d="M10 1.8L19 18H1L10 1.8z"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="fill-signal stroke-signal-text"
          />
          <path
            d="M10 7.5v4.5M10 14.9v.2"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="stroke-on-moss"
          />
        </>
      )}
      {kind === "lock" && (
        <>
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
        </>
      )}
    </svg>
  );
}
