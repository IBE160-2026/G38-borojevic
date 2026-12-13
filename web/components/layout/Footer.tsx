import Link from "next/link";

/** The one footer link: Kilder og om innholdet (also the phone's way there). */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-bark-light/40 bg-ground">
      <div className="mx-auto max-w-page px-margin-mobile py-2 text-meta lg:px-6">
        <Link
          href="/kilder"
          className="inline-flex min-h-tap-min items-center text-moss-deep"
        >
          Kilder og om innholdet
        </Link>
      </div>
    </footer>
  );
}
