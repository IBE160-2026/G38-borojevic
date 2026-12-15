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

const QUESTION_ID = /^q-[a-z0-9]+(?:-[a-z0-9]+)*-\d{3}$/;

/** One answer option; the text is always the bank's (no image questions). */
export const questionOptionSchema = z.strictObject({
  id: z.string().min(1),
  text: z.string().min(1),
});

const questionBase = {
  id: z.string().regex(QUESTION_ID, "må være q-<slug>-NNN"),
  stem: z.string().min(1),
  options: z.array(questionOptionSchema).min(2),
  explanation: z.string().min(1),
  sourceIds: z.array(z.string().min(1)).min(1, "minst én kilde"),
  stepIds: z.array(z.string().min(1)).min(1, "minst ett steg"),
};

/**
 * One question in content/quiz/question-bank.json (AR8). A multiple-choice
 * `correct` is one option id; an order `correct` is the full sequence of
 * option ids. api pytest is the full validator; this stops a malformed file.
 */
export const questionSchema = z
  .discriminatedUnion("type", [
    z.strictObject({
      ...questionBase,
      type: z.literal("multiple-choice"),
      correct: z.string().min(1),
    }),
    z.strictObject({
      ...questionBase,
      type: z.literal("order"),
      correct: z.array(z.string().min(1)).min(2),
    }),
  ])
  .superRefine((question, ctx) => {
    const ids = question.options.map((option) => option.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "alternativ-id-ene må være ulike",
      });
    }
    if (question.type === "multiple-choice") {
      if (!ids.includes(question.correct)) {
        ctx.addIssue({
          code: "custom",
          path: ["correct"],
          message: "må være id-en til et alternativ",
        });
      }
      return;
    }
    const sequence = [...question.correct].sort();
    const items = [...ids].sort();
    if (
      sequence.length !== items.length ||
      sequence.some((id, i) => id !== items[i])
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["correct"],
        message: "må inneholde alle alternativ-id-ene nøyaktig én gang",
      });
    }
  });

export const questionBankSchema = z
  .strictObject({
    version: z.number().int().min(1),
    questions: z.array(questionSchema).min(1),
  })
  .superRefine((bank, ctx) => {
    const seen = new Set<string>();
    bank.questions.forEach((question, index) => {
      if (seen.has(question.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "id"],
          message: "id-en er brukt av et annet spørsmål",
        });
      }
      seen.add(question.id);
    });
  });

const text = z.string().trim().min(1);

/**
 * content/safety/safety-gate.json (Story 4.4, FR-10): the Safety Gate's words.
 * The build stops when a required FR-10 line is missing or reworded. api
 * pytest checks the same lines.
 */
export const safetyGateSchema = z.strictObject({
  headline: z.literal("SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE."),
  lines: z
    .array(text)
    .min(2)
    .superRefine((lines, ctx) => {
      const required = [
        "Dette er ikke pålitelig støtte – jeg er en maskin. Alt du gjør, skjer på eget ansvar.",
        "Felleklar sertifiserer ingen og erstatter ikke formell opplæring.",
      ];
      for (const line of required) {
        if (!lines.includes(line)) {
          ctx.addIssue({
            code: "custom",
            message: `mangler FR-10-linjen «${line}»`,
          });
        }
      }
    }),
  holdLabel: text,
  holdHint: text,
  halfway: text,
  confirmed: text,
  leave: text,
  strip: text,
});

export type SafetyGate = z.infer<typeof safetyGateSchema>;

/** content/safety/privacy-notice.json (Story 5.2, UX-DR20): shown on the live S8. */
export const privacyNoticeSchema = z.strictObject({
  title: text,
  lines: z.array(text).min(1),
});

export type PrivacyNotice = z.infer<typeof privacyNoticeSchema>;

const tristate = z.union([z.boolean(), z.null()]);

/**
 * content/safety/risk-check-form.json (Story 4.5, FR-11): the form's questions,
 * choices and help text. api pytest checks the keys against `ScenarioFacts`.
 */
export const riskCheckFormSchema = z.strictObject({
  fields: z
    .array(
      z.discriminatedUnion("kind", [
        z.strictObject({
          key: z.string().min(1),
          kind: z.literal("number"),
          question: text,
          help: text,
          missing: text,
        }),
        z.strictObject({
          key: z.string().min(1),
          kind: z.literal("choice"),
          question: text,
          help: text,
          choices: z
            .array(z.strictObject({ value: tristate, label: text }))
            .min(2),
        }),
      ]),
    )
    .min(1),
});

export type RiskCheckForm = z.infer<typeof riskCheckFormSchema>;
export type RiskCheckField = RiskCheckForm["fields"][number];

/** A Test Scenario's form values: only the fields it states. */
export type ScenarioForm = Record<string, number | boolean | null>;

/**
 * One content/test-scenarios/ts-NN-slug/scenario.json, loosely: only what the
 * chooser, the form and the request need. Other keys are dropped, so nothing
 * but these fields reaches the browser. api pytest is the full validator.
 */
export const scenarioSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().min(1),
  title: text,
  form: z.record(z.string(), z.union([z.number(), z.boolean(), z.null()])),
  planText: z.string(),
  images: z.array(z.string().min(1)).max(1),
});

export type Scenario = z.infer<typeof scenarioSchema>;

const safetyTextSchema = z.strictObject({ title: text, body: text });

/** content/safety/{hard-stops,warnings}.json by code; shown by code only. */
export const safetyTextsSchema = z.strictObject({
  hardStops: z.record(z.string(), safetyTextSchema),
  warnings: z.record(z.string(), safetyTextSchema),
});

export type SafetyTexts = z.infer<typeof safetyTextsSchema>;

export type QuestionOption = z.infer<typeof questionOptionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type QuestionBank = z.infer<typeof questionBankSchema>;
