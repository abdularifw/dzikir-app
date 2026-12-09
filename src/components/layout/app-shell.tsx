"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "./bottom-nav";
import { DesktopSidebar } from "./desktop-sidebar";
import { PwaManager } from "./pwa-manager";
import { ThemeSync } from "./theme-sync";

export interface AppShellProps {
  children: React.ReactNode;
}

const IMMERSIVE_ROUTE_PREFIXES = ["/counter"];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isImmersive = IMMERSIVE_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isImmersive) {
    return (
      <>
        <ThemeSync />
        <main className="min-h-dvh w-full">{children}</main>
      </>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-dvh">
      <ThemeSync />
      <DesktopSidebar />
      <div className="md:pl-64">
        <PwaManager />
        <main className="mx-auto min-h-dvh w-full max-w-2xl pb-24 md:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
