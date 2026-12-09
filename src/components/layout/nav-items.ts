import { BarChart3, BookOpen, Home, Settings, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefix?: string[];
}

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Beranda",
    href: "/",
    icon: Home,
  },
  {
    label: "Dzikir",
    href: "/catalog",
    icon: BookOpen,
    matchPrefix: ["/catalog", "/dhikr"],
  },
  {
    label: "Pencapaian",
    href: "/statistics",
    icon: BarChart3,
    matchPrefix: ["/statistics"],
  },
  {
    label: "Pengaturan",
    href: "/settings",
    icon: Settings,
    matchPrefix: ["/settings"],
  },
] as const;

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") {
    return pathname === "/";
  }

  if (item.matchPrefix && item.matchPrefix.length > 0) {
    return item.matchPrefix.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
