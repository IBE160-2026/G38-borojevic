import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { buildLiveRequest } from "@/features/field-helper/checkRun";
import {
  LivePhotoSlot,
  swapPhoto,
  type LivePhoto,
} from "@/features/field-helper/LivePhotoSlot";
import {
  PLAN_MAX_LENGTH,
  PlanField,
  PrivacyNoticeBlock,
} from "@/features/field-helper/LiveSession";
import { RiskCheckForm } from "@/features/field-helper/RiskCheckForm";
import { loadPrivacyNotice, loadRiskCheckForm } from "@/lib/content";
import { fitWithin, IMAGE_ERROR_TEXT } from "@/lib/images";

// Story 5.2 (FR-11, FR-12, AR16, UX-DR19, UX-DR20): the live request, the live
// form markup and the photo slot. No jsdom: render to a string.

const SESSION = "11111111-1111-4111-8111-111111111111";
const noop = () => {};
const form = loadRiskCheckForm();
const privacy = loadPrivacyNotice();

const photo = (name: string, url = "blob:one"): LivePhoto => ({
  name,
  dataBase64: "AAAA",
  previewUrl: url,
});

describe("fitWithin", () => {
  it("keeps a small image as it is", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(1600, 1200)).toEqual({ width: 1600, height: 1200 });
  });

  it("scales the long edge down to 1600, keeping the ratio", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 });
  });

  it("never gives a zero side", () => {
    expect(fitWithin(100_000, 1)).toEqual({ width: 1600, height: 1 });
  });
});

describe("buildLiveRequest", () => {
  it("sends the form as knownFacts, a null scenario and one image", () => {
    expect(
      buildLiveRequest(
        SESSION,
        { diameterCm: 15, isOak: false },
        "Min plan",
        "QUJD",
      ),
    ).toEqual({
      sessionId: SESSION,
      scenarioId: null,
      planText: "Min plan",
      images: [{ dataBase64: "QUJD" }],
      knownFacts: { diameterCm: 15, isOak: false },
    });
  });

  it("sends no images when there is no photo", () => {
    expect(
      buildLiveRequest(SESSION, { diameterCm: 15 }, "", null).images,
    ).toEqual([]);
  });
});

describe("swapPhoto", () => {
  it("a new photo replaces the old and hands back the old preview URL", () => {
    const first = photo("a.jpg", "blob:a");
    const second = photo("b.jpg", "blob:b");
    expect(swapPhoto(first, second)).toEqual({
      photo: second,
      revoke: "blob:a",
    });
    expect(swapPhoto(null, first)).toEqual({ photo: first, revoke: null });
  });
});

describe("LivePhotoSlot", () => {
  const render = (props: Partial<Parameters<typeof LivePhotoSlot>[0]> = {}) =>
    renderToStaticMarkup(
      <LivePhotoSlot
        photo={null}
        busy={false}
        error={null}
        onPick={noop}
        onRemove={noop}
        {...props}
      />,
    );

  it("has a labelled picker for images", () => {
    const html = render();
    expect(html).toContain('for="live-photo"');
    expect(html).toContain("Legg til ett bilde");
    expect(html).toContain('type="file"');
    expect(html).toContain('accept="image/*"');
    expect(html).not.toContain("<img");
  });

  it("shows the thumbnail and a remove button that names the file", () => {
    const html = render({ photo: photo("tre.jpg") });
    expect(html).toContain("<img");
    expect(html).toContain('aria-label="Fjern bildet tre.jpg"');
    expect(html).toContain("Bytt bilde");
  });

  it("announces a refused photo in an alert", () => {
    const html = render({ error: IMAGE_ERROR_TEXT });
    expect(html).toMatch(/role="alert"[^>]*>[\s\S]*Vi kunne ikke lese bildet/);
  });
});

describe("the live form", () => {
  const render = (values: Record<string, number | boolean | null>) =>
    renderToStaticMarkup(
      <RiskCheckForm
        content={form}
        form={values}
        editable
        onChange={noop}
        onSend={noop}
        intro={<PrivacyNoticeBlock privacy={privacy} />}
        photo={
          <LivePhotoSlot
            photo={null}
            busy={false}
            error={null}
            onPick={noop}
            onRemove={noop}
          />
        }
        plan={<PlanField value="" onChange={noop} />}
      />,
    );

  it("has the privacy notice, the editable form, a photo slot and a labelled plan", () => {
    const html = render({});
    expect(html).toContain("Ikke ta med personer eller bilskilt");
    expect(html).toContain('type="radio"');
    expect(html).toContain('for="live-plan"');
    expect(html).toContain("<textarea");
    expect(html).toContain('data-testid="photo-slot"');
  });

  it("caps the plan at the length api takes", () => {
    const schemas = readFileSync(
      fileURLToPath(new URL("../../api/app/schemas.py", import.meta.url)),
      "utf-8",
    );
    const apiMax = Number(/^PLAN_TEXT_MAX_LENGTH = (\d+)$/m.exec(schemas)?.[1]);
    expect(PLAN_MAX_LENGTH).toBe(apiMax);
    expect(render({})).toMatch(
      new RegExp(`maxlength="${PLAN_MAX_LENGTH}"`, "i"),
    );
  });

  it("disables Send and shows the hint until the diameter is a number", () => {
    const empty = render({});
    expect(empty).toMatch(/<button[^>]*\sdisabled=""[^>]*>Send/);
    expect(empty).toContain("text-signal-text");
    const filled = render({ diameterCm: 20 });
    expect(filled).not.toMatch(/<button[^>]*\sdisabled=""/);
    expect(filled).not.toContain("text-signal-text");
  });

  it("holds Send back while the photo is being prepared", () => {
    const html = renderToStaticMarkup(
      <RiskCheckForm
        content={form}
        form={{ diameterCm: 20 }}
        editable
        onChange={noop}
        onSend={noop}
        sendBlocked
      />,
    );
    expect(html).toMatch(/<button[^>]*\sdisabled=""[^>]*>Send/);
  });

  it("the privacy notice avoids reassuring words", () => {
    const text = [privacy.title, ...privacy.lines].join(" ");
    expect(text).not.toMatch(/klarert|trygt|godkjent/i);
  });
});
