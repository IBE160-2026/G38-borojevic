import Link from "next/link";

import { IconBadge } from "@/components/ui";

import { navLinkClass, type NavItem } from "./nav";
import { FieldHelperNavLink } from "./FieldHelperNavLink";
import { QuizNavLink } from "./QuizNavLink";

/** Desktop navigation from 1024 px. No hamburger menu on phone (UX-DR2). */
export function TopNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Hovedmeny" className="hidden lg:ml-auto lg:block">
      <ul className="flex flex-wrap items-center gap-1">
        {items.map((item) => (
          <li key={`${item.href} ${item.label}`}>
            {item.quizStepIds ? (
              <QuizNavLink
                href={item.href}
                label={item.label}
                stepIds={item.quizStepIds}
              />
            ) : item.fieldHelper ? (
              <FieldHelperNavLink href={item.href} label={item.label} />
            ) : (
              <Link href={item.href} className={navLinkClass}>
                {item.label}
                {item.locked && (
                  <IconBadge kind="lock" label="låst" size={16} />
                )}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
