import Link from "next/link";

import { sourceAnchor, sourceYear } from "@/lib/content/format";
import type { Source } from "@/lib/content/schemas";

/** "Kilde: Publisher Year ›" to the source's entry on /kilder (UX-DR9). */
export function SourceLink({
  source,
}: {
  source: Pick<Source, "id" | "publisher" | "date">;
}) {
  return (
    <Link
      href={`/kilder#${sourceAnchor(source.id)}`}
      className="inline-flex min-h-tap-min min-w-tap-min items-center text-meta text-moss-deep"
    >
      <span>
        Kilde: {source.publisher} {sourceYear(source)}
        <span aria-hidden="true"> ›</span>
      </span>
    </Link>
  );
}
