import { z } from "zod";

/** One entry in content/sources.json; `id` is a docs/kilder.md code. */
export const sourceSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  // "YYYY" or "YYYY-MM-DD"; null when the source has no date.
  date: z
    .string()
    .regex(/^\d{4}(-\d{2}-\d{2})?$/, "dato må være ÅÅÅÅ eller ÅÅÅÅ-MM-DD")
    .nullable(),
  url: z.url({ protocol: /^https?$/, error: "må være en http(s)-adresse" }),
  // The docs/kilder.md section heading; the page groups by it.
  group: z.string().min(1),
});

export const sourcesSchema = z.array(sourceSchema).min(1);

// A heading, list item or quote line. about.md is shown without a markdown
// renderer, so it holds plain paragraphs only.
const BLOCK_LINE = /^\s*(#|>|[-*+]\s|\d+[.)]\s)/m;

/** about.md split into paragraphs (blank-line separated). */
export const aboutSchema = z
  .array(
    z
      .string()
      .refine(
        (paragraph) => !BLOCK_LINE.test(paragraph),
        "bare vanlige avsnitt: ingen overskrift, liste eller sitat",
      ),
  )
  .min(1, "teksten er tom");

export type Source = z.infer<typeof sourceSchema>;
