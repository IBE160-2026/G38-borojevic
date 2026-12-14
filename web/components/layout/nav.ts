export type NavItem = {
  href: string;
  label: string;
  /** Shown with a padlock named "låst"; still a link to the lock page. */
  locked?: boolean;
};

/** TopNav items as data. Epic 3 adds Quiz and Felthjelper after Kurs. */
export const baseNavItems: NavItem[] = [
  { href: "/kurs", label: "Kurs" },
  { href: "/kilder", label: "Kilder" },
  { href: "/kilder#om-innholdet", label: "Om innholdet" },
];
