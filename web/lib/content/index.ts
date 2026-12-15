// Server-only: reads web/.content/, copied from content/ by copy-content.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  ContentError,
  parseContent,
  parseFrontmatter,
  parseJson,
} from "./parse";
import {
  aboutSchema,
  courseStepSchema,
  privacyNoticeSchema,
  questionBankSchema,
  riskCheckFormSchema,
  safetyGateSchema,
  safetyTextsSchema,
  scenarioSchema,
  sourcesSchema,
  type CourseStep,
  type PrivacyNotice,
  type QuestionBank,
  type RiskCheckForm,
  type SafetyGate,
  type SafetyTexts,
  type Scenario,
  type Source,
} from "./schemas";

export { ContentError } from "./parse";
export type {
  CourseStep,
  KeyValue,
  PrivacyNotice,
  Question,
  QuestionBank,
  QuestionOption,
  RiskCheckField,
  RiskCheckForm,
  SafetyGate,
  SafetyTexts,
  Scenario,
  ScenarioForm,
  Source,
} from "./schemas";
export {
  groupSources,
  sourceAnchor,
  sourceYear,
  type SourceGroup,
} from "./format";

const CONTENT_DIR = path.join(process.cwd(), ".content");
const COURSE_DIR = "course";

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

function courseFiles(dir: string): string[] {
  try {
    return readdirSync(path.join(dir, COURSE_DIR))
      .filter((name) => name.endsWith(".md"))
      .sort();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(COURSE_DIR, "(rot)", `kan ikke leses: ${reason}`);
  }
}

function loadCourseFile(name: string, dir: string): CourseStep {
  const file = `${COURSE_DIR}/${name}`;
  const { data, body } = parseFrontmatter(readContentFile(file, dir), file);
  const frontmatter = parseContent(courseStepSchema, data, file);
  return { ...frontmatter, slug: name.replace(/\.md$/, ""), body };
}

/**
 * Every content/course/*.md file, sorted by `order`. The ring count N is the
 * length of this list; it is never hard-coded.
 */
export function loadCourse(dir: string = CONTENT_DIR): CourseStep[] {
  return courseFiles(dir)
    .map((name) => loadCourseFile(name, dir))
    .sort((a, b) => a.order - b.order);
}

/** content/quiz/question-bank.json: the hand-written Question Bank (AR8). */
export function loadQuestionBank(dir: string = CONTENT_DIR): QuestionBank {
  const file = "quiz/question-bank.json";
  return parseContent(
    questionBankSchema,
    parseJson(readContentFile(file, dir), file),
    file,
  );
}

/** content/safety/safety-gate.json: the Safety Gate's text (FR-10). */
export function loadSafetyGate(dir: string = CONTENT_DIR): SafetyGate {
  const file = "safety/safety-gate.json";
  return parseContent(
    safetyGateSchema,
    parseJson(readContentFile(file, dir), file),
    file,
  );
}

/** content/safety/privacy-notice.json: what the live risk check says about the photo. */
export function loadPrivacyNotice(dir: string = CONTENT_DIR): PrivacyNotice {
  const file = "safety/privacy-notice.json";
  return parseContent(
    privacyNoticeSchema,
    parseJson(readContentFile(file, dir), file),
    file,
  );
}

/** content/safety/risk-check-form.json: the form's questions and choices. */
export function loadRiskCheckForm(dir: string = CONTENT_DIR): RiskCheckForm {
  const file = "safety/risk-check-form.json";
  return parseContent(
    riskCheckFormSchema,
    parseJson(readContentFile(file, dir), file),
    file,
  );
}

/** content/safety/{hard-stops,warnings}.json: shown by code, never AI-written. */
export function loadSafetyTexts(dir: string = CONTENT_DIR): SafetyTexts {
  const read = (name: string) => {
    const file = `safety/${name}`;
    return parseJson(readContentFile(file, dir), file);
  };
  return parseContent(
    safetyTextsSchema,
    { hardStops: read("hard-stops.json"), warnings: read("warnings.json") },
    "safety/{hard-stops,warnings}.json",
  );
}

const SCENARIO_DIR = "test-scenarios";

/** Every content/test-scenarios/ts-NN-slug/scenario.json, by number. */
export function loadScenarios(dir: string = CONTENT_DIR): Scenario[] {
  let names: string[];
  try {
    names = readdirSync(path.join(dir, SCENARIO_DIR), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^ts-\d+/.test(entry.name))
      .map((entry) => entry.name);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(SCENARIO_DIR, "(rot)", `kan ikke leses: ${reason}`);
  }
  return names
    .map((name) => {
      const file = `${SCENARIO_DIR}/${name}/scenario.json`;
      return parseContent(
        scenarioSchema,
        parseJson(readContentFile(file, dir), file),
        file,
      );
    })
    .sort((a, b) => a.number - b.number);
}

/** One course step by id, or null when no course file has that id. */
export function loadCourseStep(
  id: string,
  dir: string = CONTENT_DIR,
): CourseStep | null {
  return loadCourse(dir).find((step) => step.id === id) ?? null;
}
