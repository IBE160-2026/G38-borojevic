import { parse as parseYaml } from "yaml";
import type { z } from "zod";

/** Thrown when a content file breaks its schema. Names the file and field. */
export class ContentError extends Error {
  constructor(file: string, field: string, problem: string) {
    super(`Innholdsfeil i content/${file}, felt "${field}": ${problem}`);
    this.name = "ContentError";
  }
}

type FieldName = (path: PropertyKey[]) => string;

const dottedPath: FieldName = (path) =>
  path.length ? path.map(String).join(".") : "(rot)";

/** Parse raw content with a zod schema; stop the build with a clear message. */
export function parseContent<T extends z.ZodType>(
  schema: T,
  raw: unknown,
  file: string,
  fieldName: FieldName = dottedPath,
): z.infer<T> {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  // An extra key is reported on its parent; name the key itself instead.
  const path =
    issue.code === "unrecognized_keys"
      ? [...issue.path, issue.keys[0]]
      : issue.path;
  throw new ContentError(file, fieldName(path), issue.message);
}

export function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(file, "(rot)", `ugyldig JSON: ${reason}`);
  }
}

// "---" on the first line, YAML, "---" on a line of its own, then the body.
const FRONTMATTER = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

/** Split a Markdown file into its YAML frontmatter and its body. */
export function parseFrontmatter(
  text: string,
  file: string,
): { data: unknown; body: string } {
  const match = FRONTMATTER.exec(text);
  if (!match) {
    throw new ContentError(
      file,
      "(frontmatter)",
      "filen må starte med en ---blokk med YAML",
    );
  }
  let data: unknown;
  try {
    data = parseYaml(match[1]);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(file, "(frontmatter)", `ugyldig YAML: ${reason}`);
  }
  return { data, body: text.slice(match[0].length).trim() };
}
