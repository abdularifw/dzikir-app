import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_DAILY_TARGET, DzikirDatabase } from "@/lib/db";
import { GoalRepository } from "@/lib/repositories";
import { CounterService } from "@/lib/services/counter.service";
import { DashboardService } from "@/lib/services/dashboard.service";
import { dhikrService } from "@/lib/services/dhikr.service";
import { generateId } from "@/lib/utils/date";

describe("DashboardService (IndexedDB integration)", () => {
  let db: DzikirDatabase;
  let counterService: CounterService;
  let dashboardService: DashboardService;
  const istighfar = dhikrService.getDhikrById("istighfar")!;
  const tasbih = dhikrService.getDhikrById("tasbih")!;

  beforeEach(() => {
    db = new DzikirDatabase(`dzikir_dash_test_${generateId()}`);
    counterService = new CounterService(db);
    dashboardService = new DashboardService(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("returns clean defaults when no activity exists yet", async () => {
    const today = new Date(2026, 11, 9, 8, 0, 0);
    const data = await dashboardService.getHomeDashboard(today);

    expect(data.todayDate).toBe("2026-12-09");
    expect(data.todayTotal).toBe(0);
    expect(data.dailyTarget).toBe(DEFAULT_DAILY_TARGET);
    expect(data.progressPercentage).toBe(0);
    expect(data.recentDhikr).toBeNull();
    expect(data.activeDaysLast7).toBe(0);
    expect(data.last7Days).toHaveLength(7);
  });

  it("aggregates daily totals, recent dhikr, custom daily goal, and 7-day consistency", async () => {
    const yesterday = new Date(2026, 11, 8, 19, 0, 0);
    const today = new Date(2026, 11, 9, 9, 0, 0);

    const goalRepo = new GoalRepository(db);
    await goalRepo.setDailyTarget(100);

    const { session: s1 } = await counterService.loadOrCreateSession(tasbih, yesterday);
    await counterService.increment(s1.id, yesterday);

    const { session: s2 } = await counterService.loadOrCreateSession(istighfar, today);
    for (let i = 0; i < 25; i += 1) {
      await counterService.increment(s2.id, today);
    }

    const data = await dashboardService.getHomeDashboard(today);
    expect(data.todayTotal).toBe(25);
    expect(data.dailyTarget).toBe(100);
    expect(data.progressPercentage).toBe(25);
    expect(data.uniqueDhikrToday).toBe(1);
    expect(data.recentDhikr?.dhikr.id).toBe("istighfar");
    expect(data.recentDhikr?.session?.count).toBe(25);
    expect(data.activeDaysLast7).toBe(2);
    expect(data.todayBreakdown[0]?.dhikr.id).toBe("istighfar");
  });
});
