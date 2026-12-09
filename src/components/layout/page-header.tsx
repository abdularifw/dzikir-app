"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  showBack?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  showBack = false,
  rightSlot,
  className,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "pt-safe border-border/60 bg-background/90 sticky top-0 z-30 border-b backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Kembali"
              className="text-foreground hover:bg-secondary hover:text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
          ) : showBack ? (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Kembali"
              className="text-foreground hover:bg-secondary hover:text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}

          <div className="min-w-0">
            <h1 className="text-foreground truncate text-lg font-bold tracking-tight">{title}</h1>
            {subtitle ? <p className="text-muted-foreground truncate text-xs">{subtitle}</p> : null}
          </div>
        </div>

        {rightSlot ? <div className="flex shrink-0 items-center gap-1.5">{rightSlot}</div> : null}
      </div>
    </header>
  );
}
