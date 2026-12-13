import Link from "next/link";
import type { ReactNode } from "react";

import { DemoBadge } from "./DemoBadge";
import type { NavItem } from "./nav";
import { TopNav } from "./TopNav";

/** Back-link slot, wordmark, DEMO badge and the desktop TopNav. No hamburger. */
export function Header({
  backLink,
  navItems,
}: {
  backLink?: ReactNode;
  navItems: NavItem[];
}) {
  return (
    <header className="border-b border-bark-light/40 bg-ground">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-4 gap-y-2 px-margin-mobile py-2 lg:px-6">
        {backLink}
        <Link
          href="/"
          className="inline-flex min-h-tap-min items-center font-serif text-heading-2 text-ink no-underline"
        >
          Felleklar
        </Link>
        <DemoBadge />
        <TopNav items={navItems} />
      </div>
    </header>
  );
}
