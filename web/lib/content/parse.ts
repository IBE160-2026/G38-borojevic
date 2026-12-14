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
  throw new ContentError(file, fieldName(issue.path), issue.message);
}

export function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(file, "(rot)", `ugyldig JSON: ${reason}`);
  }
}
