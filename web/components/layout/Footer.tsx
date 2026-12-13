import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-bark-light/40 bg-ground">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-1 px-margin-mobile py-4 text-meta text-ink-secondary lg:px-6">
        <Link
          href="/kilder"
          className="inline-flex min-h-tap-min items-center text-moss-deep"
        >
          Kilder og om innholdet
        </Link>
        <p>Felleklar sertifiserer ingen og erstatter ikke et motorsagkurs.</p>
      </div>
    </footer>
  );
}
