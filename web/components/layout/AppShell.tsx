import type { ReactNode } from "react";

import { loadCourse } from "@/lib/content";

import { Footer } from "./Footer";
import { Header } from "./Header";
import {
  baseNavItems,
  withFieldHelperItem,
  withQuizItem,
  type NavItem,
} from "./nav";

/**
 * Skip link + header + main + footer landmarks for every screen (UX-DR2, DR3).
 * Pages compose it (not the root layout) so they can pass a back link and
 * their own nav items.
 */
export function AppShell({
  children,
  backLink,
  navItems = withFieldHelperItem(
    withQuizItem(
      baseNavItems,
      loadCourse().map((step) => step.id),
    ),
  ),
}: {
  children: ReactNode;
  backLink?: ReactNode;
  navItems?: NavItem[];
}) {
  return (
    <>
      <a
        href="#innhold"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-tap-min focus:items-center focus:rounded-md focus:bg-surface focus:px-4 focus:text-label focus:text-ink"
      >
        Hopp til innholdet
      </a>
      <Header backLink={backLink} navItems={navItems} />
      <main
        id="innhold"
        tabIndex={-1}
        className="flex flex-1 flex-col focus:outline-none"
      >
        {children}
      </main>
      <Footer />
    </>
  );
}
