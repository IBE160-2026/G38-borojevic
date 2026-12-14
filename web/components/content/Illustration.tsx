import Image from "next/image";

/**
 * One still illustration from content/images/, framed at rounded.lg (UX-DR8,
 * DR9). `illustration` is relative to content/ (e.g. images/verneutstyr.svg);
 * copy-content serves it at /content/<illustration>. SVGs skip the optimizer.
 */
export function Illustration({
  illustration,
  alt,
}: {
  illustration: string;
  alt: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg">
      <Image
        src={`/content/${illustration}`}
        alt={alt}
        width={640}
        height={480}
        unoptimized
        loading="eager"
        className="h-auto w-full"
      />
    </div>
  );
}
