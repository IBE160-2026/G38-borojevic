export type NavItem = {
  href: string;
  label: string;
  /** Shown with a padlock and a visible "låst" word; still a link to the lock page. */
  locked?: boolean;
};

/** TopNav items as data. Later epics prepend Kurs, Quiz and Felthjelper. */
export const baseNavItems: NavItem[] = [
  { href: "/kilder", label: "Kilder" },
  { href: "/kilder#om-innholdet", label: "Om innholdet" },
];
