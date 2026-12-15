/** A big serif number or word over a meta caption, on ground (UX-DR9). */
export function KeyValue({
  value,
  caption,
}: {
  value: string;
  caption: string;
}) {
  return (
    <div className="flex h-full flex-col gap-1 rounded-md bg-ground px-4 py-3">
      <span className="font-serif text-number wrap-break-word text-ink">
        {value}
      </span>
      <span className="text-meta wrap-break-word text-ink-secondary">
        {caption}
      </span>
    </div>
  );
}
