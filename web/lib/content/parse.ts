import type { z } from "zod";

/** Thrown when a content file breaks its schema. Names the file and field. */
export class ContentError extends Error {
  constructor(file: string, field: string, problem: string) {
    super(`Innholdsfeil i content/${file}, felt "${field}": ${problem}`);
    this.name = "ContentError";
  }
}

/** Parse raw content with a zod schema; stop the build with a clear message. */
export function parseContent<T extends z.ZodType>(
  schema: T,
  raw: unknown,
  file: string,
): z.infer<T> {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue.path.length ? issue.path.join(".") : "(rot)";
  throw new ContentError(file, field, issue.message);
}

export function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ContentError(file, "(rot)", `ugyldig JSON: ${String(error)}`);
  }
}
