import type { ReactNode } from "react";

/** Surface block with a 4 px moss left border, an "i" and meta text. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-sm border-l-4 border-moss bg-surface px-4 py-3 text-meta text-ink">
      <span
        aria-hidden="true"
        className="shrink-0 font-serif text-meta font-bold text-moss-deep"
      >
        i
      </span>
      <div>{children}</div>
    </div>
  );
}
