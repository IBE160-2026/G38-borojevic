import Link from "next/link";

import { IconBadge } from "@/components/ui";

import type { NavItem } from "./nav";

/** Desktop navigation from 1024 px. No hamburger menu on phone (UX-DR2). */
export function TopNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Hovedmeny" className="hidden lg:ml-auto lg:block">
      <ul className="flex flex-wrap items-center gap-1">
        {items.map((item) => (
          <li key={`${item.href} ${item.label}`}>
            <Link
              href={item.href}
              className="inline-flex min-h-tap-min items-center gap-1 rounded-md px-3 text-label text-ink no-underline hover:bg-surface hover:underline"
            >
              {item.label}
              {item.locked && <IconBadge kind="lock" label="låst" size={16} />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
