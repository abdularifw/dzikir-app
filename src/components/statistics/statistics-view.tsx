"use client";

import * as React from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  statisticsService,
  type MonthlyCalendarData,
  type StatisticsPeriod,
  type StatisticsReport,
} from "@/lib/services/statistics.service";
import { cn } from "@/lib/utils";
import { formatIndonesianDate, getPastLocalDates, toLocalDateString } from "@/lib/utils/date";

const PERIOD_OPTIONS: readonly { id: StatisticsPeriod; label: string }[] = [
  { id: "today", label: "Hari Ini" },
  { id: "7d", label: "Minggu" },
  { id: "30d", label: "Bulan" },
  { id: "custom", label: "Kustom" },
];

const CALENDAR_HEADERS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const;

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function formatLocalTime(isoTimestamp: string): string {
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function getRelativeDayTitle(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return "Hari Ini";
  const yesterday = getPastLocalDates(2)[0];
  if (dateStr === yesterday) return "Kemarin";
  return formatIndonesianDate(dateStr);
}

export interface StatisticsViewProps {
  initialReport?: StatisticsReport | null;
  initialCalendar?: MonthlyCalendarData | null;
}

export function StatisticsView({
  initialReport = null,
  initialCalendar = null,
}: StatisticsViewProps) {
  const now = React.useMemo(() => new Date(), []);
  const todayStr = React.useMemo(() => toLocalDateString(now), [now]);
  const defaultStart = React.useMemo(
    () => getPastLocalDates(7, now)[0] ?? todayStr,
    [now, todayStr]
  );

  const [period, setPeriod] = React.useState<StatisticsPeriod>(initialReport?.period ?? "today");
  const [customStart, setCustomStart] = React.useState(defaultStart);
  const [customEnd, setCustomEnd] = React.useState(todayStr);

  const [report, setReport] = React.useState<StatisticsReport | null>(initialReport);
  const [loading, setLoading] = React.useState(!initialReport);
  const [error, setError] = React.useState<string | null>(null);

  const [calYear, setCalYear] = React.useState(initialCalendar?.year ?? now.getFullYear());
  const [calMonth, setCalMonth] = React.useState(initialCalendar?.month ?? now.getMonth());
  const [calendar, setCalendar] = React.useState<MonthlyCalendarData | null>(initialCalendar);
  const [selectedCalDate, setSelectedCalDate] = React.useState<string | null>(null);

  const loadReport = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const next = await statisticsService.getReport({
        period,
        customStartDate: customStart,
        customEndDate: customEnd,
      });
      setReport(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat statistik dzikir");
    } finally {
      setLoading(false);
    }
  }, [period, customStart, customEnd]);

  const loadCalendar = React.useCallback(async () => {
    try {
      const next = await statisticsService.getMonthlyCalendar(calYear, calMonth);
      setCalendar(next);
    } catch {
      // Abaikan jika kalender gagal dimuat terpisah
    }
  }, [calYear, calMonth]);

  React.useEffect(() => {
    if (initialReport && period === initialReport.period) return;
    void loadReport();
  }, [initialReport, period, loadReport]);

  React.useEffect(() => {
    if (initialCalendar && calYear === initialCalendar.year && calMonth === initialCalendar.month) {
      return;
    }
    void loadCalendar();
  }, [initialCalendar, calYear, calMonth, loadCalendar]);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
    setSelectedCalDate(null);
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
    setSelectedCalDate(null);
  };

  if (loading && !report) {
    return <LoadingState label="Menghitung statistik dari data lokal..." />;
  }

  if (error && !report) {
    return (
      <div className="p-4">
        <ErrorState title="Statistik tidak dapat dimuat" description={error} onRetry={loadReport} />
      </div>
    );
  }

  const maxBarValue = Math.max(1, ...(report?.dailySeries.map((point) => point.count) ?? [0]));

  const selectedCalendarCell = calendar?.days.find((d) => d.date === selectedCalDate) ?? null;

  return (
    <div className="space-y-4 px-4 py-4">
      {/* Period Selector Tabs (Screen 05 ui-app.png) */}
      <div
        role="tablist"
        aria-label="Periode statistik"
        className="bg-muted grid grid-cols-4 rounded-full p-1"
      >
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={period === opt.id}
            onClick={() => setPeriod(opt.id)}
            className={cn(
              "rounded-full py-2 text-xs font-semibold transition-colors sm:text-sm",
              period === opt.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Custom Date Range Picker */}
      {period === "custom" ? (
        <Card>
          <CardContent className="grid grid-cols-2 gap-3 p-3.5">
            <div className="space-y-1">
              <label
                htmlFor="stats-start-date"
                className="text-muted-foreground text-[11px] font-semibold"
              >
                Dari Tanggal
              </label>
              <input
                id="stats-start-date"
                type="date"
                value={customStart}
                max={todayStr}
                onChange={(e) => setCustomStart(e.target.value)}
                className="border-input bg-background text-foreground h-9 w-full rounded-xl border px-2.5 text-xs font-medium"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="stats-end-date"
                className="text-muted-foreground text-[11px] font-semibold"
              >
                Sampai Tanggal
              </label>
              <input
                id="stats-end-date"
                type="date"
                value={customEnd}
                max={todayStr}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="border-input bg-background text-foreground h-9 w-full rounded-xl border px-2.5 text-xs font-medium"
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {report ? (
        <>
          {/* Top 3 KPI Metrics (Screen 05 ui-app.png) */}
          <div className="grid grid-cols-3 gap-2.5">
            <Card>
              <CardContent className="p-3.5 text-center">
                <p className="text-muted-foreground text-[11px] font-medium">Total Dzikir</p>
                <p
                  data-testid="stats-total-count"
                  className="text-foreground mt-1 text-xl font-bold tabular-nums sm:text-2xl"
                >
                  {report.totalCount.toLocaleString("id-ID")}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3.5 text-center">
                <p className="text-muted-foreground text-[11px] font-medium">Jenis Dzikir</p>
                <p className="text-foreground mt-1 text-xl font-bold tabular-nums sm:text-2xl">
                  {report.uniqueDhikrCount}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3.5 text-center">
                <p className="text-muted-foreground text-[11px] font-medium">Target</p>
                <p className="text-primary mt-1 text-xl font-bold tabular-nums sm:text-2xl">
                  {report.targetProgressPercentage}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Summary Row */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-secondary/60 rounded-xl px-3 py-2">
              <p className="text-muted-foreground text-[11px]">Hari Aktif</p>
              <p className="text-foreground text-sm font-bold tabular-nums">
                {report.activeDays} / {report.totalDaysInRange}
              </p>
            </div>
            <div className="bg-secondary/60 rounded-xl px-3 py-2">
              <p className="text-muted-foreground text-[11px]">Rata-rata/Hari</p>
              <p className="text-foreground text-sm font-bold tabular-nums">
                {report.averagePerDay.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="bg-secondary/60 rounded-xl px-3 py-2">
              <p className="text-muted-foreground text-[11px]">Target Harian</p>
              <p className="text-foreground text-sm font-bold tabular-nums">
                {report.dailyTarget.toLocaleString("id-ID")}
              </p>
            </div>
          </div>

          {/* Daily Activity Bar Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <BarChart3 className="text-primary h-4 w-4" aria-hidden="true" />
                  {period === "today" || period === "7d"
                    ? "7 Hari Terakhir"
                    : `Grafik Aktivitas (${report.dailySeries.length} Hari)`}
                </span>
                <span className="text-muted-foreground text-xs font-medium">
                  Pekan ini: {report.weeklyTotal.toLocaleString("id-ID")}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <div
                className="flex h-36 items-end gap-1.5 overflow-x-auto pb-1"
                role="img"
                aria-label="Grafik batang aktivitas dzikir harian"
              >
                {report.dailySeries.map((point) => {
                  const heightPct =
                    point.count > 0
                      ? Math.max(10, Math.round((point.count / maxBarValue) * 100))
                      : 4;
                  const showLabel =
                    report.dailySeries.length <= 10 ||
                    report.dailySeries.indexOf(point) % 5 === 0 ||
                    point.date === report.endDate;

                  return (
                    <div
                      key={point.date}
                      title={`${formatIndonesianDate(point.date)}: ${point.count} kali`}
                      className="flex h-full min-w-[24px] flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="text-muted-foreground text-[10px] font-semibold tabular-nums">
                        {point.count > 0 && report.dailySeries.length <= 10 ? point.count : ""}
                      </span>
                      <div className="flex w-full flex-1 items-end justify-center">
                        <div
                          className={cn(
                            "w-full max-w-[28px] rounded-t-lg transition-all duration-300",
                            point.count > 0
                              ? "from-primary bg-gradient-to-t to-[#4f9a6e]"
                              : "bg-muted"
                          )}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-muted-foreground h-3.5 text-[10px] font-medium">
                        {showLabel ? point.label : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Dzikir Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Sparkles className="text-primary h-4 w-4" aria-hidden="true" />
                {period === "today" ? "Dzikir Terbanyak Hari Ini" : "Aktivitas Berdasarkan Dzikir"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {report.dhikrBreakdown.length === 0 ? (
                <p className="text-muted-foreground py-2 text-xs">
                  Belum ada catatan dzikir pada periode ini.
                </p>
              ) : (
                <ul className="space-y-3">
                  {report.dhikrBreakdown.map((entry) => (
                    <li key={entry.dhikr.id} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <Link
                          href={`/dhikr/${entry.dhikr.id}`}
                          className="text-foreground hover:text-primary truncate font-semibold"
                        >
                          {entry.dhikr.name}
                        </Link>
                        <span className="text-primary shrink-0 text-xs font-bold tabular-nums">
                          {entry.count.toLocaleString("id-ID")} kali ({entry.percentage}%)
                        </span>
                      </div>
                      <div className="bg-secondary h-1.5 w-full overflow-hidden rounded-full">
                        <div
                          className="bg-primary h-full rounded-full"
                          style={{ width: `${Math.max(4, entry.percentage)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Monthly Activity Calendar */}
          {calendar ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CalendarIcon className="text-primary h-4 w-4" aria-hidden="true" />
                  Kalender Aktivitas
                </CardTitle>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Bulan sebelumnya"
                    className="hover:bg-secondary flex h-7 w-7 items-center justify-center rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-foreground min-w-[104px] text-center text-xs font-semibold">
                    {MONTH_NAMES_ID[calendar.month]} {calendar.year}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Bulan berikutnya"
                    className="hover:bg-secondary flex h-7 w-7 items-center justify-center rounded-full"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-muted-foreground grid grid-cols-7 gap-1 text-center text-[10px] font-semibold">
                  {CALENDAR_HEADERS.map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: calendar.leadingEmptyCells }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-8" />
                  ))}
                  {calendar.days.map((cell) => {
                    const isSelected = selectedCalDate === cell.date;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        onClick={() => setSelectedCalDate(cell.date)}
                        title={`${formatIndonesianDate(cell.date)}: ${cell.totalCount} kali`}
                        className={cn(
                          "flex h-8 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-colors",
                          cell.intensity === 3 && "bg-primary text-primary-foreground",
                          cell.intensity === 2 && "bg-primary/60 text-white",
                          cell.intensity === 1 && "bg-secondary text-primary",
                          cell.intensity === 0 && "bg-muted/60 text-muted-foreground",
                          isSelected && "ring-ring ring-2 ring-offset-1"
                        )}
                      >
                        {cell.dayOfMonth}
                      </button>
                    );
                  })}
                </div>
                {selectedCalendarCell ? (
                  <p className="text-muted-foreground text-center text-xs">
                    <span className="text-foreground font-semibold">
                      {formatIndonesianDate(selectedCalendarCell.date)}:
                    </span>{" "}
                    {selectedCalendarCell.totalCount.toLocaleString("id-ID")} kali dzikir
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {/* Riwayat Dzikir (Screen 06 ui-app.png) */}
          <section aria-label="Riwayat Dzikir" className="space-y-2.5">
            <h2 className="text-foreground flex items-center gap-2 text-sm font-bold">
              <Clock className="text-primary h-4 w-4" aria-hidden="true" />
              Riwayat Dzikir
            </h2>

            {report.historyByDate.length === 0 ? (
              <EmptyState
                title="Belum ada riwayat dzikir"
                description="Mulai sesi dzikir dari katalog agar catatan harian Anda tampil di sini."
              />
            ) : (
              <div className="space-y-3">
                {report.historyByDate.map((group) => (
                  <Card key={group.date}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <div>
                        <CardTitle className="text-sm">
                          {getRelativeDayTitle(group.date, todayStr)}
                        </CardTitle>
                        <p className="text-muted-foreground text-[11px]">
                          {formatIndonesianDate(group.date)}
                        </p>
                      </div>
                      <span className="bg-secondary text-primary rounded-full px-2.5 py-1 text-xs font-bold tabular-nums">
                        {group.totalCount.toLocaleString("id-ID")} kali
                      </span>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ul className="divide-border/70 divide-y">
                        {group.items.map((item) => (
                          <li
                            key={`${group.date}-${item.dhikr.id}`}
                            className="flex items-center justify-between py-2.5 text-sm"
                          >
                            <Link
                              href={`/dhikr/${item.dhikr.id}`}
                              className="text-foreground hover:text-primary truncate font-medium"
                            >
                              {item.dhikr.name}
                            </Link>
                            <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                              <span className="text-foreground font-semibold">
                                {item.count} kali
                              </span>
                              <span className="text-muted-foreground">
                                {formatLocalTime(item.lastActivityAt)}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
