export type NavItem = {
  label: string;
  href: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Главная", href: "/" },
  { label: "Аналитика", href: "/portfolio" },
  { label: "Калькулятор", href: "/calculator" },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
