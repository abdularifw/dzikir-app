import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DATABASE_MIGRATIONS,
  DEFAULT_DAILY_TARGET,
  DzikirDatabase,
  initializeDatabase,
} from "@/lib/db";
import {
  ActivityRepository,
  DhikrRepository,
  GoalRepository,
  runDatabaseTransaction,
  SessionRepository,
  SettingsRepository,
} from "@/lib/repositories";
import { generateId } from "@/lib/utils/date";
import { ValidationError } from "@/lib/validation";
import type { Dhikr, DhikrCategory } from "@/types/dhikr";

const NOW = "2026-12-09T06:00:00.000Z";

describe("Local Database & Repositories (IndexedDB integration)", () => {
  let db: DzikirDatabase;
  let dbName: string;

  beforeEach(async () => {
    dbName = `dzikir_test_${generateId()}`;
    db = new DzikirDatabase(dbName);
    await initializeDatabase(db);
  });

  afterEach(async () => {
    await db.delete();
  });

  it("seeds default settings and daily goal idempotently without overwriting user data", async () => {
    const settingsRepo = new SettingsRepository(db);
    const goalRepo = new GoalRepository(db);

    const settings = await settingsRepo.get();
    const dailyGoal = await goalRepo.getDailyGoal();

    expect(settings.vibrationEnabled).toBe(true);
    expect(dailyGoal.targetCount).toBe(DEFAULT_DAILY_TARGET);
    expect(dailyGoal.isPersonalTarget).toBe(true);

    // Modify user values, then re-run initializeDatabase
    await settingsRepo.patch({ vibrationEnabled: false });
    await goalRepo.setDailyTarget(500);

    const secondInit = await initializeDatabase(db);
    expect(secondInit.seededDefaults.settings).toBe(false);
    expect(secondInit.seededDefaults.dailyGoal).toBe(false);

    expect((await settingsRepo.get()).vibrationEnabled).toBe(false);
    expect((await goalRepo.getDailyGoal()).targetCount).toBe(500);
  });

  it("supports ActivityRepository atomic adjustCount, zero floor, and date range queries", async () => {
    const repo = new ActivityRepository(db);

    const first = await repo.adjustCount({
      dhikrId: "istighfar",
      date: "2026-12-08",
      delta: 10,
      incrementSession: true,
      timestamp: "2026-12-08T08:00:00.000Z",
    });
    expect(first.count).toBe(10);
    expect(first.sessionCount).toBe(1);

    const afterUndo = await repo.adjustCount({
      dhikrId: "istighfar",
      date: "2026-12-08",
      delta: -25, // must clamp at 0
      timestamp: "2026-12-08T08:05:00.000Z",
    });
    expect(afterUndo.count).toBe(0);

    await repo.adjustCount({
      dhikrId: "tasbih",
      date: "2026-12-09",
      delta: 33,
      timestamp: NOW,
    });

    const range = await repo.getByDateRange("2026-12-08", "2026-12-09");
    expect(range).toHaveLength(2);

    const byDay = await repo.getByDate("2026-12-09");
    expect(byDay).toHaveLength(1);
    expect(byDay[0]?.dhikrId).toBe("tasbih");
  });

  it("supports SessionRepository CRUD and active session recovery", async () => {
    const repo = new SessionRepository(db);

    await repo.create({
      id: "ses_old",
      dhikrId: "istighfar",
      date: "2026-12-08",
      count: 33,
      target: 33,
      targetKind: "personal",
      status: "completed",
      startedAt: "2026-12-08T07:00:00.000Z",
      updatedAt: "2026-12-08T07:10:00.000Z",
      completedAt: "2026-12-08T07:10:00.000Z",
    });

    await repo.create({
      id: "ses_active",
      dhikrId: "istighfar",
      date: "2026-12-09",
      count: 25,
      target: 100,
      targetKind: "personal",
      status: "active",
      startedAt: NOW,
      updatedAt: NOW,
    });

    const recovered = await repo.getActiveByDhikrId("istighfar");
    expect(recovered?.id).toBe("ses_active");
    expect(recovered?.count).toBe(25);
  });

  it("supports SettingsRepository favorites toggle and GoalRepository per-dhikr targets", async () => {
    const settingsRepo = new SettingsRepository(db);
    const goalRepo = new GoalRepository(db);

    const added = await settingsRepo.toggleFavorite("istighfar");
    expect(added.favoriteDhikrIds).toEqual(["istighfar"]);

    const removed = await settingsRepo.toggleFavorite("istighfar");
    expect(removed.favoriteDhikrIds).toEqual([]);

    const goal = await goalRepo.setDhikrTarget("istighfar", 100);
    expect(goal.type).toBe("dhikr");
    expect(goal.dhikrId).toBe("istighfar");
    expect(goal.targetCount).toBe(100);

    await expect(goalRepo.setDailyTarget(0)).rejects.toBeInstanceOf(ValidationError);
  });

  it("rolls back multi-table transaction on error", async () => {
    const activityRepo = new ActivityRepository(db);
    const goalRepo = new GoalRepository(db);

    await expect(
      runDatabaseTransaction(
        ["activities", "goals"],
        async () => {
          await activityRepo.adjustCount({
            dhikrId: "tahmid",
            date: "2026-12-09",
            delta: 33,
            timestamp: NOW,
          });
          await goalRepo.setDailyTarget(999);
          throw new Error("Simulated mid-transaction failure");
        },
        db
      )
    ).rejects.toThrow();

    expect(await activityRepo.getByDate("2026-12-09")).toHaveLength(0);
    expect((await goalRepo.getDailyGoal()).targetCount).toBe(DEFAULT_DAILY_TARGET);
  });

  it("runs schema migrations safely across versions", async () => {
    const migName = `dzikir_mig_${generateId()}`;
    const v1Db = new DzikirDatabase(migName, DATABASE_MIGRATIONS);
    await initializeDatabase(v1Db);
    await v1Db.activities.add({
      id: "act_mig",
      dhikrId: "tasbih",
      date: "2026-12-09",
      count: 33,
      sessionCount: 1,
      lastActivityAt: NOW,
      createdAt: NOW,
      updatedAt: NOW,
    });
    v1Db.close();

    // Simulate upgrading to v2 with an upgrade hook
    let upgradedCount = 0;
    const v2Db = new DzikirDatabase(migName, [
      ...DATABASE_MIGRATIONS,
      {
        version: 2,
        stores: DATABASE_MIGRATIONS[0]!.stores,
        upgrade: async (tx) => {
          await tx
            .table("activities")
            .toCollection()
            .modify(() => {
              upgradedCount += 1;
            });
        },
      },
    ]);

    await v2Db.open();
    expect(v2Db.verno).toBe(2);
    expect(upgradedCount).toBe(1);
    const preserved = await v2Db.activities.get("act_mig");
    expect(preserved?.count).toBe(33);
    await v2Db.delete();
  });

  it("supports DhikrRepository static catalog search and category filtering", () => {
    const categories: DhikrCategory[] = [
      {
        id: "dzikir-harian",
        slug: "dzikir-harian",
        name: "Dzikir Harian",
        description: "Dzikir yang dianjurkan setiap hari",
        group: "time",
        icon: "sun",
        order: 1,
      },
    ];
    const items: Dhikr[] = [
      {
        id: "istighfar",
        slug: "istighfar",
        name: "Istighfar",
        arabic: "أَسْتَغْفِرُ اللَّهَ",
        transliteration: "Astaghfirullah",
        translation: "Aku memohon ampun kepada Allah.",
        explanation: "Memohon ampun kepada Allah.",
        virtues: [{ title: "Ampunan", summary: "Memohon ampunan Allah." }],
        references: [
          { type: "hadith", source: "HR. Muslim", citation: "No. 591", hadithGrade: "shahih" },
        ],
        categoryIds: ["dzikir-harian"],
        defaultPersonalTarget: 100,
        order: 1,
      },
    ];

    const repo = new DhikrRepository(items, categories);
    expect(repo.getAll()).toHaveLength(1);
    expect(repo.getById("istighfar")?.name).toBe("Istighfar");
    expect(repo.getByCategory("dzikir-harian")).toHaveLength(1);
    expect(repo.search("astaghfir")).toHaveLength(1);
    expect(repo.search("tidak-ada")).toHaveLength(0);
    expect(repo.getCategories("time")).toHaveLength(1);
    expect(repo.getCategories("virtue")).toHaveLength(0);
  });
});
