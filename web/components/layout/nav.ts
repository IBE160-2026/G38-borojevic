export type NavItem = {
  href: string;
  label: string;
  /** Shown with a padlock named "låst"; still a link to the lock page. */
  locked?: boolean;
  /**
   * Course step ids: the item shows a padlock until every one is done (the
   * `quizUnlocked` selector, Story 3.2). Set on the Quiz item by AppShell.
   */
  quizStepIds?: string[];
};

/** Shared by every TopNav link, so the Quiz link looks like the others. */
export const navLinkClass =
  "inline-flex min-h-tap-min items-center gap-1 rounded-md px-3 text-label text-ink no-underline hover:bg-surface hover:underline";

/** TopNav items as data. AppShell adds Quiz after Kurs; Epic 4 adds Felthjelper. */
export const baseNavItems: NavItem[] = [
  { href: "/kurs", label: "Kurs" },
  { href: "/kilder", label: "Kilder" },
  { href: "/kilder#om-innholdet", label: "Om innholdet" },
];

/** `items` with the Quiz item right after Kurs (Story 3.2). */
export function withQuizItem(items: NavItem[], stepIds: string[]): NavItem[] {
  const quiz: NavItem = { href: "/quiz", label: "Quiz", quizStepIds: stepIds };
  const at = items.findIndex((item) => item.href === "/kurs");
  return at === -1
    ? [...items, quiz]
    : [...items.slice(0, at + 1), quiz, ...items.slice(at + 1)];
}
