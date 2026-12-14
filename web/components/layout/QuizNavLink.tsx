"use client";

import Link from "next/link";

import { IconBadge } from "@/components/ui";
import { quizUnlocked, useProgress, type Progress } from "@/lib/progress";

export const navLinkClass =
  "inline-flex min-h-tap-min items-center gap-1 rounded-md px-3 text-label text-ink no-underline hover:bg-surface hover:underline";

/** The top nav "Quiz": a padlock while locked, still a link to the lock state. */
export function QuizNavLink({
  label,
  href,
  stepIds,
}: {
  label: string;
  href: string;
  stepIds: string[];
}) {
  return (
    <QuizNavLinkView
      label={label}
      href={href}
      stepIds={stepIds}
      progress={useProgress()}
    />
  );
}

export function QuizNavLinkView({
  label,
  href,
  stepIds,
  progress,
}: {
  label: string;
  href: string;
  stepIds: string[];
  /** null until storage is read: no padlock, no wrong state. */
  progress: Progress | null;
}) {
  const locked = progress !== null && !quizUnlocked(progress, stepIds);
  return (
    <Link href={href} className={navLinkClass}>
      {label}
      {locked && <IconBadge kind="lock" label="låst" size={16} />}
    </Link>
  );
}
