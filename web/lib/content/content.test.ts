import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ContentError, parseContent, parseJson } from "./parse";
import { sourcesSchema } from "./schemas";

const contentDir = path.resolve(__dirname, "../../../content");

describe("content schemas", () => {
  it("accepts the real sources.json", () => {
    const raw = parseJson(
      readFileSync(path.join(contentDir, "sources.json"), "utf-8"),
      "sources.json",
    );
    expect(parseContent(sourcesSchema, raw, "sources.json").length).toBe(24);
  });

  it("names the file and field for a broken fixture", () => {
    const broken = [
      {
        id: "SK",
        title: "x",
        publisher: "y",
        date: null,
        url: "not a url",
        group: "fag",
      },
    ];
    expect(() => parseContent(sourcesSchema, broken, "sources.json")).toThrow(
      ContentError,
    );
    expect(() => parseContent(sourcesSchema, broken, "sources.json")).toThrow(
      /content\/sources\.json, felt "0\.url"/,
    );
  });

  it("reports invalid JSON with the file name", () => {
    expect(() => parseJson("{", "sources.json")).toThrow(/sources\.json/);
  });
});
