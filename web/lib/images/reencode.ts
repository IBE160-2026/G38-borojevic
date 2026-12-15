/** The photo's longest side after re-encoding, in pixels (AR16). */
export const MAX_EDGE = 1600;
export const JPEG_QUALITY = 0.8;

export const IMAGE_ERROR_TEXT =
  "Vi kunne ikke lese bildet. Prøv et annet bilde (JPEG eller PNG).";

/** The photo could not be turned into a clean JPEG; the raw file is never used. */
export class ImageError extends Error {
  constructor(message: string = IMAGE_ERROR_TEXT) {
    super(message);
    this.name = "ImageError";
  }
}

/** Size scaled down to fit `max` on the long edge; never scaled up, never 0. */
export function fitWithin(
  width: number,
  height: number,
  max: number = MAX_EDGE,
): { width: number; height: number } {
  const longEdge = Math.max(width, height);
  if (longEdge <= max) return { width, height };
  const scale = max / longEdge;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/**
 * Decodes the file upright (EXIF orientation applied), draws it on a canvas
 * and encodes a new JPEG: the canvas carries no EXIF or location. Throws
 * `ImageError` on any failure; there is no fallback to the raw file.
 * `previewUrl` is an object URL the caller must revoke.
 */
export async function reencodeImage(
  file: Blob,
): Promise<{ dataBase64: string; previewUrl: string }> {
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new ImageError();
    // JPEG has no alpha: a transparent PNG would otherwise turn black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );
    if (!blob || blob.type !== "image/jpeg") throw new ImageError();
    const dataBase64 = toBase64(new Uint8Array(await blob.arrayBuffer()));
    return { dataBase64, previewUrl: URL.createObjectURL(blob) };
  } catch (error) {
    throw error instanceof ImageError ? error : new ImageError();
  } finally {
    bitmap?.close();
  }
}
