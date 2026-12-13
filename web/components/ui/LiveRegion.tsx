import type { ReactNode } from "react";

/**
 * Screen-reader announcement region. Keep it mounted and change its text.
 * polite → role="status", assertive → role="alert".
 */
export function LiveRegion({
  politeness = "polite",
  children,
  visuallyHidden = true,
}: {
  politeness?: "polite" | "assertive";
  children?: ReactNode;
  visuallyHidden?: boolean;
}) {
  return (
    <div
      role={politeness === "assertive" ? "alert" : "status"}
      aria-live={politeness}
      aria-atomic="true"
      className={visuallyHidden ? "sr-only" : undefined}
    >
      {children}
    </div>
  );
}
