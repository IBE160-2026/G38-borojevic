// Pure helpers with no file access, so shared components (also client ones,
// such as SourceLink in the Quiz) can import them without pulling in node:fs.
import type { Source } from "./schemas";

export type SourceGroup = { heading: string; sources: Source[] };

/** Sources grouped by their kilder.md heading, in first-seen order. */
export function groupSources(sources: Source[]): SourceGroup[] {
  const groups = new Map<string, Source[]>();
  for (const source of sources) {
    const list = groups.get(source.group) ?? [];
    list.push(source);
    groups.set(source.group, list);
  }
  return [...groups].map(([heading, list]) => ({ heading, sources: list }));
}

/** "2020-09-22" -> "2020", "2017" -> "2017", null -> "uten dato". */
export function sourceYear(source: Pick<Source, "date">): string {
  return source.date ? source.date.slice(0, 4) : "uten dato";
}

/** The stable anchor id on /kilder that Source links point to. */
export function sourceAnchor(id: string): string {
  return `kilde-${id}`;
}
