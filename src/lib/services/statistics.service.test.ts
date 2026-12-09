import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DzikirDatabase } from "@/lib/db";
import { CounterService } from "@/lib/services/counter.service";
import { dhikrService } from "@/lib/services/dhikr.service";
import { GoalService } from "@/lib/services/goal.service";
import { enumerateLocalDates, StatisticsService } from "@/lib/services/statistics.service";
import { generateId } from "@/lib/utils/date";

describe("StatisticsService & GoalService (IndexedDB integration)", () => {
  let db: DzikirDatabase;
  let counterService: CounterService;
  let statsService: StatisticsService;
  let goalService: GoalService;
  const istighfar = dhikrService.getDhikrById("istighfar")!;
  const tasbih = dhikrService.getDhikrById("tasbih")!;

  beforeEach(() => {
    db = new DzikirDatabase(`dzikir_stats_test_${generateId()}`);
    counterService = new CounterService(db);
    statsService = new StatisticsService(db);
    goalService = new GoalService(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("enumerates inclusive local date ranges accurately across month boundaries", () => {
    expect(enumerateLocalDates("2026-11-29", "2026-12-02")).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
    ]);
  });

  it("computes today, weekly, monthly, custom range reports and reflects GoalService updates", async () => {
    const day1 = new Date(2026, 11, 7, 8, 0, 0); // 2026-12-07
    const day2 = new Date(2026, 11, 9, 9, 0, 0); // 2026-12-09 (today)

    await goalService.updateDailyTarget(100);

    const { session: s1 } = await counterService.loadOrCreateSession(tasbih, day1);
    for (let i = 0; i < 33; i += 1) {
      await counterService.increment(s1.id, day1);
    }

    const { session: s2 } = await counterService.loadOrCreateSession(istighfar, day2);
    for (let i = 0; i < 50; i += 1) {
      await counterService.increment(s2.id, day2);
    }

    const todayReport = await statsService.getReport({ period: "today", nowDate: day2 });
    expect(todayReport.totalCount).toBe(50);
    expect(todayReport.uniqueDhikrCount).toBe(1);
    expect(todayReport.dailyTarget).toBe(100);
    expect(todayReport.targetProgressPercentage).toBe(50);
    expect(todayReport.weeklyTotal).toBe(83);
    expect(todayReport.dailySeries).toHaveLength(7);

    const weekReport = await statsService.getReport({ period: "7d", nowDate: day2 });
    expect(weekReport.totalCount).toBe(83);
    expect(weekReport.uniqueDhikrCount).toBe(2);
    expect(weekReport.activeDays).toBe(2);
    expect(weekReport.historyByDate).toHaveLength(2);
    expect(weekReport.historyByDate[0]?.date).toBe("2026-12-09");
    expect(weekReport.dhikrBreakdown[0]?.dhikr.id).toBe("istighfar");

    const customReport = await statsService.getReport({
      period: "custom",
      customStartDate: "2026-12-07",
      customEndDate: "2026-12-08",
      nowDate: day2,
    });
    expect(customReport.totalCount).toBe(33);
    expect(customReport.uniqueDhikrCount).toBe(1);
  });

  it("builds monthly calendar cells with intensity tiers", async () => {
    await goalService.updateDailyTarget(50);
    const day = new Date(2026, 11, 9, 10, 0, 0);
    const { session } = await counterService.loadOrCreateSession(istighfar, day);
    for (let i = 0; i < 50; i += 1) {
      await counterService.increment(session.id, day);
    }

    const calendar = await statsService.getMonthlyCalendar(2026, 11); // December 2026
    expect(calendar.days).toHaveLength(31);
    const dec9 = calendar.days.find((c) => c.date === "2026-12-09");
    expect(dec9?.totalCount).toBe(50);
    expect(dec9?.intensity).toBe(3);

    const dec1 = calendar.days.find((c) => c.date === "2026-12-01");
    expect(dec1?.totalCount).toBe(0);
    expect(dec1?.intensity).toBe(0);
  });
});
