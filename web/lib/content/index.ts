// Server-only: reads web/.content/ (copied from content/ by copy-content).
import { readFileSync } from "node:fs";
import path from "node:path";

import { parseContent, parseJson } from "./parse";
import { sourcesSchema, type Source, type SourceGroup } from "./schemas";

export { ContentError, parseContent, parseJson } from "./parse";
export type { Source, SourceGroup } from "./schemas";

const CONTENT_DIR = path.join(process.cwd(), ".content");

export function readContentFile(file: string): string {
  return readFileSync(path.join(CONTENT_DIR, file), "utf-8");
}

export function loadJson<T>(
  schema: Parameters<typeof parseContent>[0],
  file: string,
): T {
  return parseContent(schema, parseJson(readContentFile(file), file), file) as T;
}

export function loadSources(): Source[] {
  return loadJson<Source[]>(sourcesSchema, "sources.json");
}

/** Plain paragraphs of a markdown file (blank-line separated). */
export function loadParagraphs(file: string): string[] {
  return readContentFile(file)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export const sourceGroups: { id: SourceGroup; heading: string }[] = [
  { id: "fag", heading: "Fagkilder og produsenter" },
  { id: "arstid", heading: "Årstid og når du bør bruke fagfolk" },
  { id: "regler", heading: "Regler" },
];

/** "2017" from "2017", "2020-09-22" -> "2020"; null -> "udatert". */
export function sourceYear(source: Source): string {
  return source.date ? source.date.slice(0, 4) : "udatert";
}
