"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Landmark,
  LayoutGrid,
  MoonStar,
  Play,
  Sparkles,
  Sunrise,
  Sunset,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Progress } from "@/components/ui/progress";
import { DEFAULT_DAILY_TARGET } from "@/lib/db/defaults";
import { dashboardService, type HomeDashboardData } from "@/lib/services/dashboard.service";
import { cn } from "@/lib/utils";
import { formatIndonesianDate, parseLocalDateString, toLocalDateString } from "@/lib/utils/date";

const SHORTCUT_CATEGORIES = [
  {
    label: "Dzikir Pagi",
    href: "/catalog?category=dzikir-pagi",
    icon: Sunrise,
    iconBg: "bg-amber-100/90 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    label: "Dzikir Petang",
    href: "/catalog?category=dzikir-petang",
    icon: Sunset,
    iconBg: "bg-orange-100/90 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400",
  },
  {
    label: "Setelah Salat",
    href: "/catalog?category=setelah-salat",
    icon: Landmark,
    iconBg: "bg-emerald-100/90 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    label: "Lainnya",
    href: "/catalog",
    icon: LayoutGrid,
    iconBg: "bg-secondary text-primary",
  },
] as const;

const DAY_SHORT_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;

function getShortDayLabel(localDate: string): string {
  const date = parseLocalDateString(localDate);
  return DAY_SHORT_LABELS[date.getDay()] ?? "";
}

export interface HomeDashboardProps {
  initialData?: HomeDashboardData | null;
}

export function HomeDashboard({ initialData = null }: HomeDashboardProps) {
  const [data, setData] = React.useState<HomeDashboardData | null>(initialData);
  const [error, setError] = React.useState<string | null>(null);

  const loadDashboard = React.useCallback(async () => {
    try {
      setError(null);
      const result = await dashboardService.getHomeDashboard();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat ringkasan beranda");
    }
  }, []);

  React.useEffect(() => {
    if (initialData) return;
    void loadDashboard();
  }, [initialData, loadDashboard]);

  const todayDateStr = data?.todayDate ?? toLocalDateString();
  const formattedDate = formatIndonesianDate(todayDateStr);
  const todayTotal = data?.todayTotal ?? 0;
  const dailyTarget = data?.dailyTarget ?? DEFAULT_DAILY_TARGET;
  const progressPercentage = data?.progressPercentage ?? 0;

  return (
    <div className="space-y-5 pb-6">
      {/* Hero Header matching Screen 01 ui-app.png */}
      <section className="pt-safe text-primary-foreground rounded-b-[2rem] bg-gradient-to-b from-[#0e3623] via-[#175237] to-[#1c6141] px-4 pt-6 pb-6 shadow-sm">
        <div className="flex items-start justify-between gap-3 px-1">
          <div>
            <p className="text-xs font-medium text-emerald-100/80">{formattedDate}</p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white">
              Assalamu&apos;alaikum
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90">Mari perbanyak dzikir hari ini.</p>
          </div>
          <div className="text-gold flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
            <MoonStar className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        {/* Pencapaian Hari Ini Card */}
        <Link
          href="/statistics"
          className="bg-card text-card-foreground mt-5 block rounded-2xl p-4 shadow-md transition-transform focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-foreground text-sm font-semibold">Pencapaian Hari Ini</span>
            <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
          </div>

          <p className="text-foreground mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
            {todayTotal.toLocaleString("id-ID")}{" "}
            <span className="text-muted-foreground text-sm font-medium">
              / {dailyTarget.toLocaleString("id-ID")} kali
            </span>
          </p>

          <div className="mt-3 flex items-center gap-3">
            <Progress
              value={progressPercentage}
              aria-label="Progress target dzikir hari ini"
              className="h-2.5 flex-1"
            />
            <span className="text-primary w-10 text-right text-xs font-bold tabular-nums">
              {progressPercentage}%
            </span>
          </div>
        </Link>

        {/* Category Shortcuts Grid */}
        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {SHORTCUT_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="bg-card text-card-foreground flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-center shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none active:scale-95"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl",
                    item.iconBg
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-foreground line-clamp-2 text-[11px] leading-tight font-semibold">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="space-y-4 px-4">
        {error ? (
          <ErrorState
            title="Ringkasan tidak dapat dimuat"
            description={error}
            onRetry={() => void loadDashboard()}
          />
        ) : null}

        {/* Lanjutkan Dzikir / Quick Start */}
        <section aria-label="Lanjutkan Dzikir" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-foreground text-sm font-bold">Lanjutkan Dzikir</h2>
            <Link href="/catalog" className="text-primary text-xs font-semibold hover:underline">
              Lihat Katalog
            </Link>
          </div>

          {data?.recentDhikr ? (
            <Card className="hover:border-primary/40 overflow-hidden transition-colors">
              <Link
                href={`/counter/${data.recentDhikr.dhikr.id}`}
                className="focus-visible:ring-ring flex items-center gap-3.5 p-4 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              >
                <div className="bg-secondary text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-bold">
                    {data.recentDhikr.dhikr.name}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    {data.recentDhikr.dhikr.transliteration}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-right">
                  <span className="text-primary text-xs font-bold tabular-nums">
                    {data.recentDhikr.session
                      ? `${data.recentDhikr.session.count} / ${data.recentDhikr.session.target} kali`
                      : `${data.recentDhikr.todayCount} kali`}
                  </span>
                  <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
                </div>
              </Link>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-foreground text-sm font-bold">Mulai dengan Istighfar</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    Astaghfirullah — langkah ringan untuk memulai kebiasaan dzikir hari ini.
                  </p>
                </div>
                <Button asChild size="sm" className="shrink-0">
                  <Link href="/counter/istighfar">
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Mulai
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Ringkasan Konsistensi 7 Hari */}
        {data ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <CalendarDays className="text-primary h-4 w-4" aria-hidden="true" />
                Konsistensi 7 Hari Terakhir
              </CardTitle>
              <span className="bg-secondary text-primary rounded-full px-2.5 py-0.5 text-xs font-semibold">
                {data.activeDaysLast7} / 7 hari aktif
              </span>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-7 gap-1.5">
                {data.last7Days.map((day) => {
                  const isToday = day.date === data.todayDate;
                  return (
                    <div key={day.date} className="flex flex-col items-center gap-1.5">
                      <span
                        className={cn(
                          "text-[11px] font-medium",
                          isToday ? "text-primary font-bold" : "text-muted-foreground"
                        )}
                      >
                        {getShortDayLabel(day.date)}
                      </span>
                      <div
                        title={`${formatIndonesianDate(day.date)}: ${day.totalCount} kali`}
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-colors",
                          day.hasActivity
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : isToday
                              ? "border-primary/50 bg-secondary/50 text-primary border border-dashed"
                              : "bg-muted text-muted-foreground"
                        )}
                      >
                        {day.hasActivity ? "✓" : "·"}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Target pribadi membantu menjaga ritme, bukan kewajiban. Setiap dzikir yang Anda baca
                bernilai kebaikan.
              </p>
            </CardContent>
          </Card>
        ) : null}

        {/* Ringkasan Aktivitas Hari Ini */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm">Aktivitas Hari Ini</CardTitle>
            <Link href="/statistics" className="text-primary text-xs font-semibold hover:underline">
              Statistik Lengkap
            </Link>
          </CardHeader>
          <CardContent>
            {data && data.todayBreakdown.length > 0 ? (
              <ul className="divide-border/70 divide-y">
                {data.todayBreakdown.slice(0, 4).map((item) => (
                  <li key={item.dhikr.id}>
                    <Link
                      href={`/counter/${item.dhikr.id}`}
                      className="hover:text-primary flex items-center justify-between py-2.5 text-sm transition-colors"
                    >
                      <span className="text-foreground truncate font-medium">
                        {item.dhikr.name}
                      </span>
                      <span className="text-primary shrink-0 font-semibold tabular-nums">
                        {item.count} kali
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-start gap-3 py-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Belum ada catatan dzikir hari ini. Pilih bacaan dari katalog untuk mulai
                  berdzikir.
                </p>
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href="/catalog">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Buka Katalog
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
