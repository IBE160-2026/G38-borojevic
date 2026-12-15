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
  /**
   * The item shows a padlock until the Quiz is passed (the
   * `fieldHelperUnlocked` selector, Story 4.4). Set by `withFieldHelperItem`.
   */
  fieldHelper?: boolean;
};

/** Shared by every TopNav link, so the Quiz link looks like the others. */
export const navLinkClass =
  "inline-flex min-h-tap-min items-center gap-1 rounded-md px-3 text-label text-ink no-underline hover:bg-surface hover:underline";

/** TopNav items as data. AppShell adds Quiz after Kurs and Felthjelper after Quiz. */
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

/** `items` with Felthjelper right after Quiz, or after Kurs without one (Story 4.4). */
export function withFieldHelperItem(items: NavItem[]): NavItem[] {
  const helper: NavItem = {
    href: "/felthjelper",
    label: "Felthjelper",
    fieldHelper: true,
  };
  const after = items.findIndex((item) => item.href === "/quiz");
  const at = after === -1 ? items.findIndex((i) => i.href === "/kurs") : after;
  return at === -1
    ? [...items, helper]
    : [...items.slice(0, at + 1), helper, ...items.slice(at + 1)];
}
