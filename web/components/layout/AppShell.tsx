import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { Header } from "./Header";
import { baseNavItems, type NavItem } from "./nav";

/** Header + main + footer landmarks for every screen (UX-DR2, DR3). */
export function AppShell({
  children,
  backLink,
  navItems = baseNavItems,
}: {
  children: ReactNode;
  backLink?: ReactNode;
  navItems?: NavItem[];
}) {
  return (
    <>
      <a
        href="#innhold"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3"
      >
        Hopp til innholdet
      </a>
      <Header backLink={backLink} navItems={navItems} />
      <main id="innhold" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
