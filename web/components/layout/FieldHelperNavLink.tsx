"use client";

import Link from "next/link";

import { IconBadge } from "@/components/ui";
import {
  fieldHelperUnlocked,
  useProgress,
  type Progress,
} from "@/lib/progress";

import { navLinkClass } from "./nav";

/** The top nav "Felthjelper": a padlock while locked, still a link to S6. */
export function FieldHelperNavLink({
  label,
  href,
}: {
  label: string;
  href: string;
}) {
  return (
    <FieldHelperNavLinkView
      label={label}
      href={href}
      progress={useProgress()}
    />
  );
}

export function FieldHelperNavLinkView({
  label,
  href,
  progress,
}: {
  label: string;
  href: string;
  /** null until storage is read: no padlock, no wrong state. */
  progress: Progress | null;
}) {
  const locked = progress !== null && !fieldHelperUnlocked(progress);
  return (
    <Link href={href} className={navLinkClass}>
      {label}
      {locked && <IconBadge kind="lock" label="låst" size={16} />}
    </Link>
  );
}
