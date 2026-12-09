"use client";

import * as React from "react";
import Link from "next/link";
import { BookMarked, Check, Heart, Info, Play, Share2, Sparkles, Target } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import type { Dhikr, DhikrCategory, HadithGrade } from "@/types/dhikr";

export interface DhikrDetailViewProps {
  dhikr: Dhikr;
  categories: readonly DhikrCategory[];
}

type DetailTab = "virtues" | "explanation" | "references";

const HADITH_GRADE_LABELS: Record<HadithGrade, { label: string; className: string }> = {
  muttafaq_alaih: {
    label: "Muttafaq 'alaih",
    className: "bg-primary/12 text-primary",
  },
  shahih: {
    label: "Shahih",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  hasan: {
    label: "Hasan",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
};

export function DhikrDetailView({ dhikr, categories }: DhikrDetailViewProps) {
  const [activeTab, setActiveTab] = React.useState<DetailTab>("virtues");
  const [copied, setCopied] = React.useState(false);

  const favoriteIds = useSettingsStore((s) => s.settings.favoriteDhikrIds);
  const hydrate = useSettingsStore((s) => s.hydrate);
  const toggleFavorite = useSettingsStore((s) => s.toggleFavorite);

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const isFavorite = favoriteIds.includes(dhikr.id);

  const handleShare = async () => {
    const shareText = `${dhikr.name}\n\n${dhikr.arabic}\n${dhikr.transliteration}\n"${dhikr.translation}"`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: dhikr.name, text: shareText });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Abaikan jika pengguna membatalkan share dialog
    }
  };

  return (
    <div>
      <PageHeader
        title={dhikr.name}
        backHref="/catalog"
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => void toggleFavorite(dhikr.id)}
              aria-label={isFavorite ? "Hapus dari favorit" : "Simpan ke favorit"}
              aria-pressed={isFavorite}
              className={cn(
                "focus-visible:ring-ring flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none",
                isFavorite
                  ? "bg-rose-50 text-rose-500 dark:bg-rose-950/40"
                  : "text-foreground hover:bg-secondary"
              )}
            >
              <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Bagikan atau salin bacaan dzikir"
              className="text-foreground hover:bg-secondary focus-visible:ring-ring flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              {copied ? (
                <Check className="text-primary h-5 w-5" aria-hidden="true" />
              ) : (
                <Share2 className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </>
        }
      />

      <div className="space-y-5 px-4 py-5">
        {/* Arabic, Transliteration, Translation */}
        <Card className="border-border/70 bg-card">
          <CardContent className="space-y-4 px-5 py-6 text-center">
            <p className="font-arabic text-foreground text-3xl sm:text-4xl">{dhikr.arabic}</p>
            <div className="space-y-1.5">
              <p className="text-foreground text-base font-bold">{dhikr.transliteration}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">{dhikr.translation}</p>
            </div>
          </CardContent>
        </Card>

        {/* Sunnah Repetition vs Personal Target Distinction */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {dhikr.sunnahRepetition ? (
            <div className="border-primary/20 bg-secondary/70 rounded-2xl border p-3.5">
              <div className="text-primary flex items-center gap-2 text-xs font-bold">
                <BookMarked className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tuntunan Sunnah: {dhikr.sunnahRepetition.count} kali</span>
              </div>
              <p className="text-foreground/85 mt-1 text-xs leading-relaxed">
                {dhikr.sunnahRepetition.note}
              </p>
              <p className="text-muted-foreground mt-1 text-[11px] font-medium">
                Dalil: {dhikr.sunnahRepetition.referenceCitation}
              </p>
            </div>
          ) : (
            <div className="border-border bg-card rounded-2xl border p-3.5">
              <div className="text-foreground flex items-center gap-2 text-xs font-bold">
                <Info className="text-primary h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tanpa Batasan Jumlah Khusus</span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                Bacaan ini dapat diamalkan sesuai kelapangan tanpa terikat satu bilangan wajib
                tertentu.
              </p>
            </div>
          )}

          <div className="border-border bg-card rounded-2xl border p-3.5">
            <div className="text-foreground flex items-center gap-2 text-xs font-bold">
              <Target className="text-primary h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Target Pribadi: {dhikr.defaultPersonalTarget} kali</span>
            </div>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              Target pribadi bersifat opsional untuk membantu konsistensi, bukan ketentuan agama.
            </p>
          </div>
        </div>

        {/* Detail Tabs: Keutamaan | Penjelasan | Dalil */}
        <div className="space-y-3">
          <div
            role="tablist"
            aria-label="Informasi detail dzikir"
            className="bg-muted grid grid-cols-3 rounded-full p-1"
          >
            {(
              [
                { id: "virtues", label: "Keutamaan" },
                { id: "explanation", label: "Penjelasan" },
                { id: "references", label: "Dalil" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-full py-2 text-xs font-semibold transition-colors sm:text-sm",
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "virtues" ? (
            <div role="tabpanel" aria-label="Keutamaan" className="space-y-2.5">
              {dhikr.virtues.map((virtue, index) => (
                <Card key={`${virtue.title}-${index}`}>
                  <CardContent className="flex items-start gap-3 p-4">
                    <div className="bg-gold-soft dark:text-gold mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-amber-700">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h2 className="text-foreground text-sm font-bold">{virtue.title}</h2>
                      <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                        {virtue.summary}
                      </p>
                      {virtue.referenceCitation ? (
                        <p className="text-primary text-[11px] font-semibold">
                          Sumber: {virtue.referenceCitation}
                        </p>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : null}

          {activeTab === "explanation" ? (
            <div role="tabpanel" aria-label="Penjelasan" className="space-y-3">
              <Card>
                <CardContent className="space-y-4 p-4">
                  <p className="text-foreground/90 text-sm leading-relaxed">{dhikr.explanation}</p>
                  {categories.length > 0 ? (
                    <div className="border-border space-y-2 border-t pt-3">
                      <p className="text-muted-foreground text-xs font-semibold">
                        Kategori Terkait
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/catalog?category=${cat.id}`}
                            className="bg-secondary text-primary hover:bg-accent rounded-full px-3 py-1 text-xs font-medium transition-colors"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          ) : null}

          {activeTab === "references" ? (
            <div role="tabpanel" aria-label="Dalil" className="space-y-2.5">
              {dhikr.references.map((ref, index) => {
                const gradeMeta = ref.hadithGrade ? HADITH_GRADE_LABELS[ref.hadithGrade] : null;
                return (
                  <Card key={`${ref.citation}-${index}`}>
                    <CardContent className="space-y-1.5 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-foreground text-sm font-bold">{ref.citation}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                            {ref.type === "quran"
                              ? "Al-Qur'an"
                              : ref.type === "hadith"
                                ? "Hadis"
                                : "Ulama"}
                          </span>
                          {gradeMeta ? (
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                gradeMeta.className
                              )}
                            >
                              {gradeMeta.label}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <p className="text-muted-foreground text-xs font-medium">{ref.source}</p>
                      {ref.note ? (
                        <p className="text-foreground/85 text-xs leading-relaxed">{ref.note}</p>
                      ) : null}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Start Counter CTA */}
        <div className="pt-2">
          <Button asChild size="lg" className="w-full shadow-md">
            <Link href={`/counter/${dhikr.id}`}>
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Mulai Berdzikir
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
