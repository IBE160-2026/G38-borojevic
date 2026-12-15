import { Button, LiveRegion } from "@/components/ui";

/** The one photo the live form holds: re-encoded, with an in-memory preview. */
export type LivePhoto = {
  name: string;
  dataBase64: string;
  previewUrl: string;
};

export const REMOVE_PHOTO_LABEL = (name: string) => `Fjern bildet ${name}`;

/**
 * Putting a photo in the slot: the new one replaces the old, and the old
 * preview URL is handed back so the caller revokes it.
 */
export function swapPhoto(
  previous: LivePhoto | null,
  next: LivePhoto,
): { photo: LivePhoto; revoke: string | null } {
  return { photo: next, revoke: previous?.previewUrl ?? null };
}

/**
 * The photo slot of the live S8 (FR-11): one labelled picker (camera or
 * library on a phone), a thumbnail with a remove button naming the file, and
 * an announced message when a photo is refused.
 */
export function LivePhotoSlot({
  photo,
  busy,
  error,
  onPick,
  onRemove,
}: {
  photo: LivePhoto | null;
  busy: boolean;
  error: string | null;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  return (
    <div
      data-testid="photo-slot"
      className="flex flex-col gap-2 rounded-md border-2 border-dashed border-ink-secondary p-4"
    >
      <label htmlFor="live-photo" className="text-label text-ink">
        {photo ? "Bytt bilde" : "Legg til ett bilde"}
      </label>
      <span className="text-meta text-ink-secondary">
        Ett bilde av treet, tatt fra siden. Et nytt bilde erstatter det forrige.
      </span>
      <input
        id="live-photo"
        data-testid="photo-input"
        type="file"
        accept="image/*"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Cleared so choosing the same file again still fires a change.
          event.target.value = "";
          if (file) onPick(file);
        }}
        className="text-body text-ink"
      />
      {busy && (
        <p role="status" className="text-meta text-ink-secondary">
          Gjør bildet klart …
        </p>
      )}
      <LiveRegion politeness="assertive" visuallyHidden={false}>
        {error && (
          <p data-testid="photo-error" className="text-body text-signal-text">
            {error}
          </p>
        )}
      </LiveRegion>
      {photo && (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- an in-memory preview URL */}
          <img
            src={photo.previewUrl}
            alt={`Valgt bilde: ${photo.name}`}
            data-testid="photo-thumbnail"
            className="max-h-40 rounded-sm object-contain"
          />
          <Button
            variant="secondary"
            onClick={onRemove}
            aria-label={REMOVE_PHOTO_LABEL(photo.name)}
          >
            Fjern
          </Button>
        </div>
      )}
    </div>
  );
}
