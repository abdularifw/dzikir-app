"use client";

import * as React from "react";
import { ArrowLeft, ChevronRight, Heart, Info, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import type { Dhikr, DhikrCategory, DhikrCategoryGroup } from "@/types/dhikr";
import { CategoryIcon } from "./category-icon";
import { DhikrCard } from "./dhikr-card";

export interface CatalogViewProps {
  dhikrList: readonly Dhikr[];
  categories: readonly DhikrCategory[];
  initialCategoryId?: string | null;
}

export function CatalogView({ dhikrList, categories, initialCategoryId = null }: CatalogViewProps) {
  const initialCategory = initialCategoryId
    ? (categories.find((c) => c.id === initialCategoryId) ?? null)
    : null;

  const [query, setQuery] = React.useState("");
  const [activeGroup, setActiveGroup] = React.useState<DhikrCategoryGroup>(
    initialCategory?.group ?? "time"
  );
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string | null>(
    initialCategory?.id ?? null
  );
  const [onlyFavorites, setOnlyFavorites] = React.useState(false);

  const favoriteIds = useSettingsStore((s) => s.settings.favoriteDhikrIds);
  const hydrate = useSettingsStore((s) => s.hydrate);
  const toggleFavorite = useSettingsStore((s) => s.toggleFavorite);

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    if (initialCategoryId || typeof window === "undefined") return;
    const categoryParam = new URLSearchParams(window.location.search).get("category");
    if (!categoryParam) return;
    const matched = categories.find((c) => c.id === categoryParam);
    if (matched) {
      setActiveGroup(matched.group);
      setSelectedCategoryId(matched.id);
    }
  }, [categories, initialCategoryId]);

  const selectedCategory = React.useMemo(
    () =>
      selectedCategoryId ? (categories.find((c) => c.id === selectedCategoryId) ?? null) : null,
    [categories, selectedCategoryId]
  );

  const visibleCategories = React.useMemo(
    () => categories.filter((c) => c.group === activeGroup),
    [categories, activeGroup]
  );

  const categoryCounts = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of dhikrList) {
      for (const catId of item.categoryIds) {
        counts.set(catId, (counts.get(catId) ?? 0) + 1);
      }
    }
    return counts;
  }, [dhikrList]);

  const filteredDhikr = React.useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const rawQuery = query.trim();
    const favSet = new Set(favoriteIds);

    return dhikrList.filter((item) => {
      if (selectedCategoryId && !item.categoryIds.includes(selectedCategoryId)) {
        return false;
      }
      if (onlyFavorites && !favSet.has(item.id)) {
        return false;
      }
      if (normalized) {
        const matches =
          item.name.toLowerCase().includes(normalized) ||
          item.transliteration.toLowerCase().includes(normalized) ||
          item.translation.toLowerCase().includes(normalized) ||
          item.arabic.includes(rawQuery);
        if (!matches) return false;
      }
      return true;
    });
  }, [dhikrList, selectedCategoryId, onlyFavorites, favoriteIds, query]);

  const isFiltering = Boolean(query.trim() || selectedCategoryId || onlyFavorites);

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategoryId(null);
    setOnlyFavorites(false);
  };

  return (
    <div className="space-y-4 px-4 py-4">
      {/* Search input */}
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari dzikir, bacaan, atau arti..."
          aria-label="Cari dzikir"
          className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-ring/25 h-11 w-full rounded-full border pr-10 pl-10 text-sm focus:ring-2 focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Segmented tabs + Favorite filter */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Kelompok kategori dzikir"
          className="bg-muted grid flex-1 grid-cols-2 rounded-full p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "time" && !onlyFavorites}
            onClick={() => {
              setActiveGroup("time");
              setSelectedCategoryId(null);
              setOnlyFavorites(false);
            }}
            className={cn(
              "rounded-full py-2 text-xs font-semibold transition-colors sm:text-sm",
              activeGroup === "time" && !onlyFavorites
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Kategori Waktu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "virtue" && !onlyFavorites}
            onClick={() => {
              setActiveGroup("virtue");
              setSelectedCategoryId(null);
              setOnlyFavorites(false);
            }}
            className={cn(
              "rounded-full py-2 text-xs font-semibold transition-colors sm:text-sm",
              activeGroup === "virtue" && !onlyFavorites
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Keutamaan
          </button>
        </div>

        <button
          type="button"
          aria-pressed={onlyFavorites}
          onClick={() => setOnlyFavorites((prev) => !prev)}
          className={cn(
            "flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:text-sm",
            onlyFavorites
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-secondary"
          )}
        >
          <Heart className={cn("h-4 w-4", onlyFavorites && "fill-current")} aria-hidden="true" />
          <span>Favorit</span>
          {favoriteIds.length > 0 ? (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px]",
                onlyFavorites ? "bg-white/20 text-white" : "bg-secondary text-primary"
              )}
            >
              {favoriteIds.length}
            </span>
          ) : null}
        </button>
      </div>

      {/* Selected category banner */}
      {selectedCategory ? (
        <div className="bg-secondary/80 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <CategoryIcon name={selectedCategory.icon} className="h-9 w-9" />
            <div className="min-w-0">
              <p className="text-foreground truncate text-sm font-bold">{selectedCategory.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {selectedCategory.description}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedCategoryId(null)}
            className="shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Semua
          </Button>
        </div>
      ) : null}

      {/* Educational disclaimer when viewing Keutamaan tab */}
      {!onlyFavorites && activeGroup === "virtue" && !query.trim() ? (
        <div className="border-border/80 bg-card/80 text-muted-foreground flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed">
          <Info className="text-primary mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Kategori keutamaan merupakan pengelompokan edukatif berdasarkan dalil, bukan jaminan
            otomatis atas manfaat duniawi tertentu.
          </p>
        </div>
      ) : null}

      {/* Category cards (default browse mode) */}
      {!isFiltering ? (
        <section aria-label="Daftar kategori dzikir" className="space-y-2.5">
          {visibleCategories.map((category) => {
            const count = categoryCounts.get(category.id) ?? 0;
            return (
              <Card
                key={category.id}
                className="hover:border-primary/40 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId(category.id)}
                  className="focus-visible:ring-ring flex w-full items-center gap-3.5 p-3.5 text-left focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                >
                  <CategoryIcon name={category.icon} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-foreground truncate text-sm font-bold sm:text-base">
                        {category.name}
                      </h2>
                      <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium">
                        {count} dzikir
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                      {category.description}
                    </p>
                  </div>
                  <ChevronRight
                    className="text-muted-foreground h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </Card>
            );
          })}
        </section>
      ) : null}

      {/* Filtered or All Dhikr list */}
      <section aria-label="Daftar dzikir" className="space-y-2.5">
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-foreground text-sm font-bold">
            {onlyFavorites
              ? "Dzikir Favorit"
              : selectedCategory
                ? `Bacaan ${selectedCategory.name}`
                : query.trim()
                  ? `Hasil Pencarian (${filteredDhikr.length})`
                  : `Semua Dzikir (${filteredDhikr.length})`}
          </h2>
          {isFiltering ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-primary text-xs font-semibold hover:underline"
            >
              Reset filter
            </button>
          ) : null}
        </div>

        {filteredDhikr.length === 0 ? (
          <EmptyState
            icon={
              onlyFavorites ? (
                <Heart className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Search className="h-6 w-6" aria-hidden="true" />
              )
            }
            title={onlyFavorites ? "Belum ada dzikir favorit" : "Dzikir tidak ditemukan"}
            description={
              onlyFavorites
                ? "Tekan ikon hati pada dzikir yang sering Anda baca agar mudah diakses kembali."
                : `Tidak ada bacaan yang cocok dengan kata kunci "${query.trim()}".`
            }
            action={
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Tampilkan Semua Dzikir
              </Button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {filteredDhikr.map((item) => (
              <DhikrCard
                key={item.id}
                dhikr={item}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={(id) => void toggleFavorite(id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
