"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoonStar } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavItemActive, MAIN_NAV_ITEMS } from "./nav-items";

export function DesktopSidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Navigasi desktop"
      className="md:border-border md:bg-card hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r"
    >
      <div className="flex items-center gap-3 px-6 pt-7 pb-6">
        <div className="bg-primary text-primary-foreground flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm">
          <MoonStar className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-primary text-lg font-bold tracking-tight">Dzikir</p>
          <p className="text-muted-foreground text-xs">Tenang, Lokal &amp; Offline</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 px-3">
        {MAIN_NAV_ITEMS.map((item) => {
          const active = isNavItemActive(pathname, item);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-secondary text-primary font-semibold"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="bg-secondary/60 text-muted-foreground m-4 rounded-xl p-3.5 text-xs leading-relaxed">
        Semua data aktivitas dzikir tersimpan lokal di perangkat Anda.
      </div>
    </aside>
  );
}
