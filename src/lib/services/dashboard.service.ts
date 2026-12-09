import { getDatabase, initializeDatabase, type DzikirDatabase } from "@/lib/db";
import {
  ActivityRepository,
  DhikrRepository,
  GoalRepository,
  SessionRepository,
} from "@/lib/repositories";
import { calculateTargetProgress } from "@/lib/services/counter.service";
import { getPastLocalDates, toLocalDateString } from "@/lib/utils/date";
import type { LocalDateString, SessionRecord } from "@/types/database";
import type { Dhikr } from "@/types/dhikr";

export interface RecentDhikrSummary {
  dhikr: Dhikr;
  session: SessionRecord | null;
  todayCount: number;
}

export interface TodayDhikrBreakdownItem {
  dhikr: Dhikr;
  count: number;
  lastActivityAt: string;
}

export interface ConsistencyDayStatus {
  date: LocalDateString;
  hasActivity: boolean;
  totalCount: number;
}

export interface HomeDashboardData {
  todayDate: LocalDateString;
  todayTotal: number;
  dailyTarget: number;
  progressPercentage: number;
  uniqueDhikrToday: number;
  recentDhikr: RecentDhikrSummary | null;
  todayBreakdown: TodayDhikrBreakdownItem[];
  last7Days: ConsistencyDayStatus[];
  activeDaysLast7: number;
}

export class DashboardService {
  private readonly db: DzikirDatabase;
  private readonly activityRepo: ActivityRepository;
  private readonly sessionRepo: SessionRepository;
  private readonly goalRepo: GoalRepository;
  private readonly dhikrRepo: DhikrRepository;

  constructor(
    database: DzikirDatabase = getDatabase(),
    dhikrRepo: DhikrRepository = new DhikrRepository()
  ) {
    this.db = database;
    this.activityRepo = new ActivityRepository(database);
    this.sessionRepo = new SessionRepository(database);
    this.goalRepo = new GoalRepository(database);
    this.dhikrRepo = dhikrRepo;
  }

  async getHomeDashboard(nowDate: Date = new Date()): Promise<HomeDashboardData> {
    await initializeDatabase(this.db);

    const todayDate = toLocalDateString(nowDate);
    const past7Dates = getPastLocalDates(7, nowDate);
    const startDate = past7Dates[0] ?? todayDate;

    const [dailyGoal, recentActivities, rangeActivities, recentSessions] = await Promise.all([
      this.goalRepo.getDailyGoal(),
      this.activityRepo.getRecent(5),
      this.activityRepo.getByDateRange(startDate, todayDate),
      this.sessionRepo.getRecent(10),
    ]);

    const todayActivities = rangeActivities
      .filter((a) => a.date === todayDate && a.count > 0)
      .sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));

    const todayTotal = todayActivities.reduce((sum, a) => sum + a.count, 0);
    const progress = calculateTargetProgress(todayTotal, dailyGoal.targetCount);

    // Bangun ringkasan 7 hari terakhir
    const totalsByDate = new Map<LocalDateString, number>();
    for (const act of rangeActivities) {
      if (act.count > 0) {
        totalsByDate.set(act.date, (totalsByDate.get(act.date) ?? 0) + act.count);
      }
    }

    const last7Days: ConsistencyDayStatus[] = past7Dates.map((date) => {
      const total = totalsByDate.get(date) ?? 0;
      return {
        date,
        hasActivity: total > 0,
        totalCount: total,
      };
    });

    const activeDaysLast7 = last7Days.filter((d) => d.hasActivity).length;

    // Tentukan dzikir terakhir untuk "Lanjutkan Dzikir"
    const latestActiveSession = recentSessions.find((s) => s.status === "active" && s.count > 0);
    const latestActivity = recentActivities.find((a) => a.count > 0);
    const recentDhikrId = latestActiveSession?.dhikrId ?? latestActivity?.dhikrId ?? null;

    let recentDhikr: RecentDhikrSummary | null = null;
    if (recentDhikrId) {
      const dhikr = this.dhikrRepo.getById(recentDhikrId);
      if (dhikr) {
        const activeSession =
          latestActiveSession?.dhikrId === dhikr.id
            ? latestActiveSession
            : ((await this.sessionRepo.getActiveByDhikrId(dhikr.id)) ?? null);
        const todayEntry = todayActivities.find((a) => a.dhikrId === dhikr.id);
        recentDhikr = {
          dhikr,
          session: activeSession,
          todayCount: todayEntry?.count ?? 0,
        };
      }
    }

    const todayBreakdown: TodayDhikrBreakdownItem[] = todayActivities
      .map((act) => {
        const dhikr = this.dhikrRepo.getById(act.dhikrId);
        if (!dhikr) return null;
        return {
          dhikr,
          count: act.count,
          lastActivityAt: act.lastActivityAt,
        };
      })
      .filter((item): item is TodayDhikrBreakdownItem => item !== null);

    return {
      todayDate,
      todayTotal,
      dailyTarget: dailyGoal.targetCount,
      progressPercentage: progress.percentage,
      uniqueDhikrToday: todayBreakdown.length,
      recentDhikr,
      todayBreakdown,
      last7Days,
      activeDaysLast7,
    };
  }
}

export const dashboardService = new DashboardService();
