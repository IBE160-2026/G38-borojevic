import Link from "next/link";

/** Context back link in the header slot, e.g. "‹ Innhold". */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-tap-min items-center text-label text-moss-deep no-underline hover:underline"
    >
      ‹ {label}
    </Link>
  );
}
