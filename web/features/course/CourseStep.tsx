import type { ReactNode } from "react";
import Markdown from "react-markdown";

import { Illustration, KeyValue, SourceLink } from "@/components/content";
import type { CourseStep as Step, Source } from "@/lib/content/schemas";

import { stepFrameClass } from "./frame";
import { StepHeading } from "./StepHeading";

// The body is plain prose. No raw HTML (react-markdown escapes it, and there
// is no rehype-raw); anything beyond these elements is unwrapped to its text.
const BODY_ELEMENTS = ["p", "strong", "em", "ul", "ol", "li"];

/**
 * One Course Step (S2): title, illustration, body, key values and sources.
 * `children` (the finish action) comes last, after the sources.
 */
export function CourseStep({
  step,
  sources,
  children,
}: {
  step: Step;
  sources: Source[];
  children?: ReactNode;
}) {
  // The step sits on surface (DESIGN.md course-step), so the key values on
  // ground stand out from it.
  return (
    <article className={stepFrameClass}>
      <StepHeading>{step.title}</StepHeading>

      <div className="motion-grow">
        <Illustration
          illustration={step.illustration}
          alt={step.illustrationAlt}
        />
      </div>

      <div className="flex flex-col gap-4">
        <Markdown allowedElements={BODY_ELEMENTS} unwrapDisallowed>
          {step.body}
        </Markdown>
      </div>

      {/* role="list": Safari drops list semantics when list-style is none. */}
      <ul role="list" className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {step.keyValues.map((keyValue) => (
          <li key={keyValue.value}>
            <KeyValue value={keyValue.value} caption={keyValue.caption} />
          </li>
        ))}
      </ul>

      <ul role="list" className="flex flex-col">
        {sources.map((source) => (
          <li key={source.id}>
            <SourceLink source={source} />
          </li>
        ))}
      </ul>

      {children}
    </article>
  );
}
