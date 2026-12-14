// Server-only: reads web/.content/, copied from content/ by copy-content.
import { readFileSync } from "node:fs";
import path from "node:path";

import { ContentError, parseContent, parseJson } from "./parse";
import { aboutSchema, sourcesSchema, type Source } from "./schemas";

export { ContentError } from "./parse";
export type { Source } from "./schemas";

const CONTENT_DIR = path.join(process.cwd(), ".content");

function readContentFile(file: string, dir: string): string {
  try {
    return readFileSync(path.join(dir, file), "utf-8");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(file, "(rot)", `kan ikke leses: ${reason}`);
  }
}

/** content/sources.json, in docs/kilder.md order. */
export function loadSources(dir: string = CONTENT_DIR): Source[] {
  const file = "sources.json";
  return parseContent(
    sourcesSchema,
    parseJson(readContentFile(file, dir), file),
    file,
  );
}

/** content/about.md as plain paragraphs, line breaks inside joined. */
export function loadAbout(dir: string = CONTENT_DIR): string[] {
  const file = "about.md";
  const paragraphs = readContentFile(file, dir)
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return parseContent(aboutSchema, paragraphs, file, (issuePath) =>
    issuePath.length ? `avsnitt ${Number(issuePath[0]) + 1}` : "(rot)",
  ).map((paragraph) => paragraph.replace(/\s*\n\s*/g, " "));
}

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
