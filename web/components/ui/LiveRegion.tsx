/** Screen-reader announcement region. Keep it mounted and change its text. */
export function LiveRegion({
  politeness = "polite",
  children,
  visuallyHidden = true,
}: {
  politeness?: "polite" | "assertive";
  children?: React.ReactNode;
  visuallyHidden?: boolean;
}) {
  return (
    <div
      aria-live={politeness}
      role={politeness === "assertive" ? "alert" : "status"}
      aria-atomic="true"
      className={visuallyHidden ? "sr-only" : undefined}
    >
      {children}
    </div>
  );
}
