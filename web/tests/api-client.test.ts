import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ApiError,
  checkField,
  getStatus,
  isCheckResponse,
  type CheckRequest,
  type CheckResponse,
} from "@/lib/api";

// lib/api is the only place web calls api (AR5). These tests pin what the
// screens rely on: the error envelope becomes an ApiError with the code and
// message from api, a broken or partial answer is never shown (AR25), and an
// unreachable api gives null from getStatus, never a guessed mode (AD-12).

const answer: CheckResponse = {
  reply: "Svar.",
  questions: [],
  planRecap: ["Plan."],
  photoObservations: [],
  facts: { diameterCm: 18 },
  warnings: [],
  hardStops: [],
} as unknown as CheckResponse;

const request = { form: {}, planText: "" } as unknown as CheckRequest;

function respond(status: number, body: unknown, json = true) {
  const fetchMock = vi.fn(async () =>
    json
      ? new Response(JSON.stringify(body), {
          status,
          headers: { "Content-Type": "application/json" },
        })
      : new Response(String(body), { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getStatus", () => {
  it("returns the status from /api/status", async () => {
    const fetchMock = respond(200, {
      mode: "demo",
      promptVersion: 1,
      model: null,
    });
    await expect(getStatus()).resolves.toEqual({
      mode: "demo",
      promptVersion: 1,
      model: null,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/status",
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: "application/json" }),
      }),
    );
  });

  it("is null when api answers with an error", async () => {
    respond(500, { error: { code: "INTERNAL", message: "x" } });
    await expect(getStatus()).resolves.toBeNull();
  });

  it("is null when api cannot be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    await expect(getStatus()).resolves.toBeNull();
  });
});

describe("checkField", () => {
  it("POSTs the request as JSON and returns a complete answer", async () => {
    const fetchMock = respond(200, answer);
    await expect(checkField(request)).resolves.toEqual(answer);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("/api/field-helper/check");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(request);
    expect(init.headers).toMatchObject({
      Accept: "application/json",
      "Content-Type": "application/json",
    });
  });

  it("turns the error envelope into an ApiError with api's code and message", async () => {
    respond(413, {
      error: { code: "PAYLOAD_TOO_LARGE", message: "Bildet er for stort." },
    });
    const error = await checkField(request).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
      message: "Bildet er for stort.",
    });
  });

  it("falls back to INTERNAL and a plain message when the error body is not JSON", async () => {
    respond(502, "Bad Gateway", false);
    const error = await checkField(request).catch((e: unknown) => e);
    expect(error).toMatchObject({
      status: 502,
      code: "INTERNAL",
      message: "Noe gikk galt. Prøv igjen.",
    });
  });

  it("refuses a partial answer instead of showing it (AR25)", async () => {
    const partial: Record<string, unknown> = { ...answer };
    delete partial.hardStops;
    respond(200, partial);
    const error = await checkField(request).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: "INTERNAL" });
  });

  it("passes an abort through to the caller", async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        if (init.signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        return new Response(JSON.stringify(answer), { status: 200 });
      }),
    );
    controller.abort();
    await expect(checkField(request, controller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});

describe("isCheckResponse", () => {
  it("accepts a complete answer", () => {
    expect(isCheckResponse(answer)).toBe(true);
  });

  it.each([
    ["null", null],
    ["a string", "svar"],
    ["no reply", { ...answer, reply: undefined }],
    ["questions not a list", { ...answer, questions: "x" }],
    ["no warnings", { ...answer, warnings: undefined }],
    ["no hardStops", { ...answer, hardStops: undefined }],
    ["facts null", { ...answer, facts: null }],
  ])("rejects %s", (_name, value) => {
    expect(isCheckResponse(value)).toBe(false);
  });
});
