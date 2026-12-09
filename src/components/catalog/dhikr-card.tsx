"use client";

import Link from "next/link";
import { ChevronRight, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Dhikr } from "@/types/dhikr";

export interface DhikrCardProps {
  dhikr: Dhikr;
  isFavorite: boolean;
  onToggleFavorite: (dhikrId: string) => void;
}

export function DhikrCard({ dhikr, isFavorite, onToggleFavorite }: DhikrCardProps) {
  return (
    <Card className="group hover:border-primary/40 relative overflow-hidden transition-colors">
      <div className="flex items-stretch">
        <Link
          href={`/dhikr/${dhikr.id}`}
          className="focus-visible:ring-ring flex min-w-0 flex-1 flex-col gap-1.5 p-4 pr-2 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
        >
          <div className="flex items-center gap-2">
            <h3 className="text-foreground group-hover:text-primary truncate text-base font-semibold">
              {dhikr.name}
            </h3>
            {dhikr.sunnahRepetition ? (
              <span className="bg-secondary text-primary shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                Sunnah {dhikr.sunnahRepetition.count}x
              </span>
            ) : null}
          </div>

          <p className="font-arabic text-foreground/95 line-clamp-1 text-right text-xl">
            {dhikr.arabic}
          </p>

          <p className="text-muted-foreground line-clamp-1 text-xs font-medium">
            {dhikr.transliteration}
          </p>
        </Link>

        <div className="flex shrink-0 items-center gap-0.5 pr-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(dhikr.id)}
            aria-label={
              isFavorite ? `Hapus ${dhikr.name} dari favorit` : `Tambahkan ${dhikr.name} ke favorit`
            }
            aria-pressed={isFavorite}
            className={cn(
              "focus-visible:ring-ring flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none",
              isFavorite
                ? "text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} aria-hidden="true" />
          </button>

          <Link
            href={`/dhikr/${dhikr.id}`}
            aria-label={`Lihat detail ${dhikr.name}`}
            className="text-muted-foreground group-hover:text-primary flex h-9 w-7 items-center justify-center"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
