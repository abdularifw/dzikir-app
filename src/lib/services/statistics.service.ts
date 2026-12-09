import { getDatabase, initializeDatabase, type DzikirDatabase } from "@/lib/db";
import { ActivityRepository, DhikrRepository, GoalRepository } from "@/lib/repositories";
import { calculateTargetProgress } from "@/lib/services/counter.service";
import {
  getPastLocalDates,
  isValidLocalDateString,
  parseLocalDateString,
  toLocalDateString,
} from "@/lib/utils/date";
import type { LocalDateString } from "@/types/database";
import type { Dhikr } from "@/types/dhikr";

export type StatisticsPeriod = "today" | "7d" | "30d" | "custom";

export interface DailySeriesPoint {
  date: LocalDateString;
  label: string;
  count: number;
}

export interface DhikrBreakdownEntry {
  dhikr: Dhikr;
  count: number;
  percentage: number;
}

export interface HistoryDayItem {
  dhikr: Dhikr;
  count: number;
  lastActivityAt: string;
}

export interface HistoryDayGroup {
  date: LocalDateString;
  totalCount: number;
  items: HistoryDayItem[];
}

export interface StatisticsReport {
  period: StatisticsPeriod;
  startDate: LocalDateString;
  endDate: LocalDateString;
  totalCount: number;
  uniqueDhikrCount: number;
  activeDays: number;
  totalDaysInRange: number;
  averagePerActiveDay: number;
  averagePerDay: number;
  dailyTarget: number;
  targetProgressPercentage: number;
  todayTotal: number;
  weeklyTotal: number;
  monthlyTotal: number;
  dailySeries: DailySeriesPoint[];
  dhikrBreakdown: DhikrBreakdownEntry[];
  historyByDate: HistoryDayGroup[];
}

export interface CalendarDayCell {
  date: LocalDateString;
  dayOfMonth: number;
  totalCount: number;
  intensity: 0 | 1 | 2 | 3;
}

export interface MonthlyCalendarData {
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  leadingEmptyCells: number;
  days: CalendarDayCell[];
}

const SHORT_DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;

export function enumerateLocalDates(
  startDate: LocalDateString,
  endDate: LocalDateString
): LocalDateString[] {
  if (!isValidLocalDateString(startDate) || !isValidLocalDateString(endDate)) {
    return [];
  }
  const start = parseLocalDateString(startDate);
  const end = parseLocalDateString(endDate);
  if (start > end) return [];

  const dates: LocalDateString[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  // Guard max 366 days to prevent runaway loops on extreme custom ranges
  let safety = 0;
  while (cursor <= end && safety < 366) {
    dates.push(toLocalDateString(cursor));
    cursor.setDate(cursor.getDate() + 1);
    safety += 1;
  }
  return dates;
}

export class StatisticsService {
  private readonly db: DzikirDatabase;
  private readonly activityRepo: ActivityRepository;
  private readonly goalRepo: GoalRepository;
  private readonly dhikrRepo: DhikrRepository;

  constructor(
    database: DzikirDatabase = getDatabase(),
    dhikrRepo: DhikrRepository = new DhikrRepository()
  ) {
    this.db = database;
    this.activityRepo = new ActivityRepository(database);
    this.goalRepo = new GoalRepository(database);
    this.dhikrRepo = dhikrRepo;
  }

  async getReport(params: {
    period: StatisticsPeriod;
    customStartDate?: LocalDateString;
    customEndDate?: LocalDateString;
    nowDate?: Date;
  }): Promise<StatisticsReport> {
    await initializeDatabase(this.db);

    const now = params.nowDate ?? new Date();
    const today = toLocalDateString(now);
    const past7 = getPastLocalDates(7, now);
    const past30 = getPastLocalDates(30, now);

    let startDate = today;
    let endDate = today;

    if (params.period === "7d") {
      startDate = past7[0] ?? today;
      endDate = today;
    } else if (params.period === "30d") {
      startDate = past30[0] ?? today;
      endDate = today;
    } else if (params.period === "custom") {
      const validStart =
        params.customStartDate && isValidLocalDateString(params.customStartDate)
          ? params.customStartDate
          : (past7[0] ?? today);
      const validEnd =
        params.customEndDate && isValidLocalDateString(params.customEndDate)
          ? params.customEndDate
          : today;
      if (validStart <= validEnd) {
        startDate = validStart;
        endDate = validEnd;
      } else {
        startDate = validEnd;
        endDate = validStart;
      }
    }

    const queryStart = startDate < (past30[0] ?? today) ? startDate : (past30[0] ?? today);
    const queryEnd = endDate > today ? endDate : today;

    const [dailyGoal, allRangeActivities] = await Promise.all([
      this.goalRepo.getDailyGoal(),
      this.activityRepo.getByDateRange(queryStart, queryEnd),
    ]);

    const nonZeroAll = allRangeActivities.filter((a) => a.count > 0);
    const todayTotal = nonZeroAll
      .filter((a) => a.date === today)
      .reduce((sum, a) => sum + a.count, 0);
    const weekStart = past7[0] ?? today;
    const weeklyTotal = nonZeroAll
      .filter((a) => a.date >= weekStart && a.date <= today)
      .reduce((sum, a) => sum + a.count, 0);
    const monthStart = past30[0] ?? today;
    const monthlyTotal = nonZeroAll
      .filter((a) => a.date >= monthStart && a.date <= today)
      .reduce((sum, a) => sum + a.count, 0);

    const periodActivities = nonZeroAll.filter((a) => a.date >= startDate && a.date <= endDate);
    const totalCount = periodActivities.reduce((sum, a) => sum + a.count, 0);

    const rangeDates = enumerateLocalDates(startDate, endDate);
    const totalDaysInRange = Math.max(1, rangeDates.length);

    // Chart dates: for "today" we still display the 7-day trend chart (like Screen 05 in ui-app.png)
    const chartDates = params.period === "today" ? past7 : rangeDates;
    const totalsByDate = new Map<LocalDateString, number>();
    for (const act of nonZeroAll) {
      totalsByDate.set(act.date, (totalsByDate.get(act.date) ?? 0) + act.count);
    }

    const dailySeries: DailySeriesPoint[] = chartDates.map((date) => {
      const d = parseLocalDateString(date);
      const label =
        chartDates.length <= 7
          ? (SHORT_DAY_NAMES[d.getDay()] ?? String(d.getDate()))
          : `${d.getDate()}/${d.getMonth() + 1}`;
      return {
        date,
        label,
        count: totalsByDate.get(date) ?? 0,
      };
    });

    const periodDatesWithActivity = new Set(periodActivities.map((a) => a.date));
    const activeDays = periodDatesWithActivity.size;
    const averagePerActiveDay = activeDays > 0 ? Math.round(totalCount / activeDays) : 0;
    const averagePerDay = Math.round(totalCount / totalDaysInRange);

    const targetNumerator = params.period === "today" ? todayTotal : averagePerDay;
    const targetProgressPercentage = calculateTargetProgress(
      targetNumerator,
      dailyGoal.targetCount
    ).percentage;

    // Breakdown by dhikr
    const countByDhikr = new Map<string, number>();
    for (const act of periodActivities) {
      countByDhikr.set(act.dhikrId, (countByDhikr.get(act.dhikrId) ?? 0) + act.count);
    }

    const dhikrBreakdown: DhikrBreakdownEntry[] = Array.from(countByDhikr.entries())
      .map(([dhikrId, count]) => {
        const dhikr = this.dhikrRepo.getById(dhikrId);
        if (!dhikr) return null;
        return {
          dhikr,
          count,
          percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
        };
      })
      .filter((entry): entry is DhikrBreakdownEntry => entry !== null)
      .sort((a, b) => b.count - a.count);

    // History grouped by date (descending)
    const grouped = new Map<LocalDateString, HistoryDayItem[]>();
    for (const act of periodActivities) {
      const dhikr = this.dhikrRepo.getById(act.dhikrId);
      if (!dhikr) continue;
      const list = grouped.get(act.date) ?? [];
      list.push({
        dhikr,
        count: act.count,
        lastActivityAt: act.lastActivityAt,
      });
      grouped.set(act.date, list);
    }

    const historyByDate: HistoryDayGroup[] = Array.from(grouped.entries())
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([date, items]) => {
        const sortedItems = items.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));
        return {
          date,
          totalCount: sortedItems.reduce((sum, i) => sum + i.count, 0),
          items: sortedItems,
        };
      });

    return {
      period: params.period,
      startDate,
      endDate,
      totalCount,
      uniqueDhikrCount: dhikrBreakdown.length,
      activeDays,
      totalDaysInRange,
      averagePerActiveDay,
      averagePerDay,
      dailyTarget: dailyGoal.targetCount,
      targetProgressPercentage,
      todayTotal,
      weeklyTotal,
      monthlyTotal,
      dailySeries,
      dhikrBreakdown,
      historyByDate,
    };
  }

  async getMonthlyCalendar(year: number, month: number): Promise<MonthlyCalendarData> {
    await initializeDatabase(this.db);

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = toLocalDateString(firstDay);
    const endDate = toLocalDateString(lastDay);

    const [dailyGoal, activities] = await Promise.all([
      this.goalRepo.getDailyGoal(),
      this.activityRepo.getByDateRange(startDate, endDate),
    ]);

    const totalsByDate = new Map<LocalDateString, number>();
    for (const act of activities) {
      if (act.count > 0) {
        totalsByDate.set(act.date, (totalsByDate.get(act.date) ?? 0) + act.count);
      }
    }

    const totalDays = lastDay.getDate();
    const days: CalendarDayCell[] = [];
    for (let dayNum = 1; dayNum <= totalDays; dayNum += 1) {
      const dateStr = toLocalDateString(new Date(year, month, dayNum));
      const count = totalsByDate.get(dateStr) ?? 0;
      let intensity: 0 | 1 | 2 | 3 = 0;
      if (count > 0) {
        const ratio = count / Math.max(1, dailyGoal.targetCount);
        if (ratio >= 1) intensity = 3;
        else if (ratio >= 0.4) intensity = 2;
        else intensity = 1;
      }
      days.push({
        date: dateStr,
        dayOfMonth: dayNum,
        totalCount: count,
        intensity,
      });
    }

    // Monday-first grid offset (Sen=0 .. Min=6)
    const jsDay = firstDay.getDay(); // 0=Sun, 1=Mon
    const leadingEmptyCells = jsDay === 0 ? 6 : jsDay - 1;

    return {
      year,
      month,
      leadingEmptyCells,
      days,
    };
  }
}

export const statisticsService = new StatisticsService();
