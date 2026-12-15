import { afterEach, describe, expect, it, vi } from "vitest";

import {
  IMAGE_ERROR_TEXT,
  ImageError,
  JPEG_QUALITY,
  MAX_EDGE,
  reencodeImage,
} from "@/lib/images";

// reencodeImage (AR16): the photo is decoded upright, drawn on a canvas and
// encoded as a new JPEG, so no EXIF or location leaves the browser. Any
// failure is an ImageError; the raw file is never used. Vitest runs in Node,
// so the canvas and createImageBitmap are fakes that record what was done.

type Calls = string[];

function fakeBrowser({
  width = 4000,
  height = 3000,
  decode = true,
  context = true,
  blob = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], {
    type: "image/jpeg",
  }) as Blob | null,
} = {}) {
  const calls: Calls = [];
  const bitmap = {
    width,
    height,
    close: vi.fn(() => calls.push("close")),
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() =>
      context
        ? {
            set fillStyle(value: string) {
              calls.push(`fillStyle ${value}`);
            },
            fillRect: (...args: number[]) =>
              calls.push(`fillRect ${args.join(",")}`),
            drawImage: (_image: unknown, ...args: number[]) =>
              calls.push(`drawImage ${args.join(",")}`),
          }
        : null,
    ),
    toBlob: vi.fn(
      (resolve: (b: Blob | null) => void, type: string, quality: number) => {
        calls.push(`toBlob ${type} ${quality}`);
        resolve(blob);
      },
    ),
  };
  const createImageBitmap = vi.fn(async (_file: Blob, options: unknown) => {
    calls.push(`decode ${JSON.stringify(options)}`);
    if (!decode) throw new Error("cannot decode");
    return bitmap;
  });
  vi.stubGlobal("createImageBitmap", createImageBitmap);
  vi.stubGlobal("document", { createElement: vi.fn(() => canvas) });
  return { calls, bitmap, canvas };
}

const photo = new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("reencodeImage", () => {
  it("decodes upright, scales to 1600 px, fills white, and encodes a JPEG", async () => {
    const { calls, canvas } = fakeBrowser({ width: 4000, height: 3000 });

    const result = await reencodeImage(photo);

    expect(MAX_EDGE).toBe(1600);
    expect(canvas.width).toBe(1600);
    expect(canvas.height).toBe(1200);
    expect(calls).toEqual([
      'decode {"imageOrientation":"from-image"}',
      "fillStyle #ffffff",
      "fillRect 0,0,1600,1200",
      "drawImage 0,0,1600,1200",
      `toBlob image/jpeg ${JPEG_QUALITY}`,
      "close",
    ]);
    // The new JPEG's bytes, not the original file's.
    expect(result.dataBase64).toBe(btoa("\xff\xd8\xff\xd9"));
    expect(result.previewUrl).toMatch(/^blob:/);
    URL.revokeObjectURL(result.previewUrl);
  });

  it("keeps a small photo at its size", async () => {
    const { canvas } = fakeBrowser({ width: 800, height: 600 });
    await reencodeImage(photo);
    expect([canvas.width, canvas.height]).toEqual([800, 600]);
  });

  it.each([
    ["the photo cannot be decoded", { decode: false }],
    ["the canvas has no 2D context", { context: false }],
    ["the canvas gives no blob", { blob: null }],
    [
      "the browser cannot write JPEG",
      { blob: new Blob([new Uint8Array([1])], { type: "image/png" }) },
    ],
  ])("throws ImageError when %s", async (_name, options) => {
    fakeBrowser(options);
    const error = await reencodeImage(photo).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ImageError);
    expect((error as Error).message).toBe(IMAGE_ERROR_TEXT);
  });

  it("closes the bitmap also when encoding fails", async () => {
    const { bitmap } = fakeBrowser({ blob: null });
    await reencodeImage(photo).catch(() => undefined);
    expect(bitmap.close).toHaveBeenCalledOnce();
  });
});
