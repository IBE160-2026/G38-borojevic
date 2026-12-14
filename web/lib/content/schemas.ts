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

/** A key value: a big number or word over a short caption. */
export const keyValueSchema = z.strictObject({
  value: z.string().min(1),
  caption: z.string().min(1),
});

/**
 * The frontmatter of one content/course/<slug>.md file (AR8). api pytest is
 * the full validator; this only stops the build on a malformed file.
 */
export const courseStepSchema = z.strictObject({
  id: z
    .string()
    .regex(/^step-[a-z0-9]+(?:-[a-z0-9]+)*$/, "må være step-<slug>"),
  order: z.number().int().min(1),
  title: z.string().min(1),
  // Relative to content/, under images/, never outside it.
  illustration: z
    .string()
    .regex(
      /^images\/(?:[\w-][\w.-]*\/)*[\w-]+\.svg$/,
      "må være en .svg under images/",
    ),
  illustrationAlt: z.string().trim().min(1, "tekstalternativet er tomt"),
  sourceIds: z.array(z.string().min(1)).min(1, "minst én kilde"),
  keyValues: z
    .array(keyValueSchema)
    .min(1, "minst én nøkkelverdi")
    .max(3, "høyst tre nøkkelverdier"),
});

export type KeyValue = z.infer<typeof keyValueSchema>;

/** A course step: the frontmatter plus the file slug and Markdown body. */
export type CourseStep = z.infer<typeof courseStepSchema> & {
  slug: string;
  body: string;
};
