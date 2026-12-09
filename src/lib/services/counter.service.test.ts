import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DzikirDatabase } from "@/lib/db";
import { dhikrService } from "@/lib/services/dhikr.service";
import {
  calculateTargetProgress,
  CounterService,
  resolveInitialTarget,
} from "@/lib/services/counter.service";
import { generateId } from "@/lib/utils/date";

describe("CounterService (unit & IndexedDB integration)", () => {
  let db: DzikirDatabase;
  let service: CounterService;
  const istighfar = dhikrService.getDhikrById("istighfar")!;
  const tasbih = dhikrService.getDhikrById("tasbih")!;

  beforeEach(() => {
    db = new DzikirDatabase(`dzikir_counter_test_${generateId()}`);
    service = new CounterService(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("calculates target progress cleanly including counts exceeding target", () => {
    expect(calculateTargetProgress(0, 33)).toEqual({
      count: 0,
      target: 33,
      percentage: 0,
      isTargetReached: false,
    });
    expect(calculateTargetProgress(33, 33)).toEqual({
      count: 33,
      target: 33,
      percentage: 100,
      isTargetReached: true,
    });
    expect(calculateTargetProgress(45, 33)).toEqual({
      count: 45,
      target: 33,
      percentage: 100,
      isTargetReached: true,
    });
  });

  it("distinguishes Sunnah repetition from personal target in resolveInitialTarget", () => {
    expect(resolveInitialTarget(tasbih)).toEqual({ target: 33, targetKind: "sunnah" });
    expect(resolveInitialTarget(istighfar)).toEqual({ target: 100, targetKind: "personal" });
    expect(
      resolveInitialTarget(tasbih, {
        id: "g1",
        type: "dhikr",
        dhikrId: "tasbih",
        targetCount: 99,
        isPersonalTarget: true,
        createdAt: "2026-12-09T00:00:00.000Z",
        updatedAt: "2026-12-09T00:00:00.000Z",
      })
    ).toEqual({ target: 99, targetKind: "personal" });
  });

  it("handles rapid repeated clicks without losing a single count", async () => {
    const day = new Date(2026, 11, 9, 8, 0, 0);
    const { session } = await service.loadOrCreateSession(istighfar, day);

    // Fire 25 parallel increments simulating rapid tapping
    const promises = Array.from({ length: 25 }, () => service.increment(session.id, day));
    const results = await Promise.all(promises);

    const last = results[results.length - 1]!;
    expect(last.session.count).toBe(25);
    expect(last.activity?.count).toBe(25);

    const summary = await service.getDailyActivitySummary("2026-12-09");
    expect(summary.totalCount).toBe(25);
    expect(summary.uniqueDhikrCount).toBe(1);
  });

  it("prevents undo from going below zero and allows continuing past target", async () => {
    const day = new Date(2026, 11, 9, 9, 0, 0);
    const { session } = await service.loadOrCreateSession(istighfar, day);
    await service.updateTarget(session.id, 2, "personal", day);

    // Undo at 0 stays 0
    const atZero = await service.undo(session.id, day);
    expect(atZero.session.count).toBe(0);

    // Reach target (2) and continue to 3
    await service.increment(session.id, day);
    const reached = await service.increment(session.id, day);
    expect(reached.justReachedTarget).toBe(true);
    expect(reached.session.count).toBe(2);

    const continued = await service.increment(session.id, day);
    expect(continued.session.count).toBe(3);

    // Undo back to 2
    const undone = await service.undo(session.id, day);
    expect(undone.session.count).toBe(2);
  });

  it("recovers active session after simulated refresh/reopen", async () => {
    const day = new Date(2026, 11, 9, 10, 0, 0);
    const { session } = await service.loadOrCreateSession(tasbih, day);
    await service.increment(session.id, day);
    await service.increment(session.id, day);
    await service.increment(session.id, day);

    // Simulate reload with a brand-new CounterService instance pointing to the same DB
    const reloadedService = new CounterService(db);
    const recovered = await reloadedService.loadOrCreateSession(tasbih, day);
    expect(recovered.session.id).toBe(session.id);
    expect(recovered.session.count).toBe(3);
    expect(recovered.todayActivity?.count).toBe(3);
  });

  it("resets session counter to 0 while preserving daily activity and session history", async () => {
    const day = new Date(2026, 11, 9, 11, 0, 0);
    const { session } = await service.loadOrCreateSession(istighfar, day);
    await service.increment(session.id, day);
    await service.increment(session.id, day);

    const fresh = await service.reset(session.id, day);
    expect(fresh.id).not.toBe(session.id);
    expect(fresh.count).toBe(0);

    // Daily activity history remains preserved
    const summary = await service.getDailyActivitySummary("2026-12-09");
    expect(summary.totalCount).toBe(2);

    const history = await service.getSessionHistory();
    expect(history.some((s) => s.id === session.id && s.count === 2)).toBe(true);
  });

  it("separates activities across different local dates", async () => {
    const day1 = new Date(2026, 11, 8, 23, 55, 0);
    const day2 = new Date(2026, 11, 9, 0, 5, 0);

    const { session } = await service.loadOrCreateSession(istighfar, day1);
    await service.increment(session.id, day1);
    await service.increment(session.id, day2);
    await service.increment(session.id, day2);

    expect((await service.getDailyActivitySummary("2026-12-08")).totalCount).toBe(1);
    expect((await service.getDailyActivitySummary("2026-12-09")).totalCount).toBe(2);
  });
});
