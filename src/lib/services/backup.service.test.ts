import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DzikirDatabase } from "@/lib/db";
import { ActivityRepository, GoalRepository, SettingsRepository } from "@/lib/repositories";
import { BackupService, parseBackupJson } from "@/lib/services/backup.service";
import { CounterService } from "@/lib/services/counter.service";
import { dhikrService } from "@/lib/services/dhikr.service";
import { generateId } from "@/lib/utils/date";
import { ValidationError } from "@/lib/validation";
import { BACKUP_SCHEMA_VERSION } from "@/types/database";

describe("BackupService (IndexedDB round-trip integration)", () => {
  let sourceDb: DzikirDatabase;
  let targetDb: DzikirDatabase;
  let sourceBackup: BackupService;
  let targetBackup: BackupService;
  const istighfar = dhikrService.getDhikrById("istighfar")!;
  const tasbih = dhikrService.getDhikrById("tasbih")!;

  beforeEach(() => {
    sourceDb = new DzikirDatabase(`dzikir_bak_src_${generateId()}`);
    targetDb = new DzikirDatabase(`dzikir_bak_tgt_${generateId()}`);
    sourceBackup = new BackupService(sourceDb);
    targetBackup = new BackupService(targetDb);
  });

  afterEach(async () => {
    await sourceDb.delete();
    await targetDb.delete();
  });

  it("exports valid schema v1 JSON without static master content and round-trips via replace", async () => {
    const day = new Date(2026, 11, 9, 8, 30, 0);
    const counter = new CounterService(sourceDb);
    const settingsRepo = new SettingsRepository(sourceDb);
    const goalRepo = new GoalRepository(sourceDb);

    await goalRepo.setDailyTarget(500);
    await settingsRepo.toggleFavorite("istighfar");
    const { session } = await counter.loadOrCreateSession(istighfar, day);
    for (let i = 0; i < 12; i += 1) {
      await counter.increment(session.id, day);
    }

    const exported = await sourceBackup.exportBackup(day);
    expect(exported.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(exported.data.activities).toHaveLength(1);
    expect("dhikr" in exported.data).toBe(false);

    const serialized = sourceBackup.serializeBackup(exported);
    const parsed = parseBackupJson(serialized);
    expect(parsed.valid).toBe(true);
    expect(parsed.summary?.totalDhikrCount).toBe(12);

    // Seed targetDb with different data, then replace
    const targetGoalRepo = new GoalRepository(targetDb);
    await targetGoalRepo.setDailyTarget(99);

    const restoreResult = await targetBackup.restoreBackup(parsed.payload, "replace");
    expect(restoreResult.restoredActivities).toBe(1);
    expect((await targetGoalRepo.getDailyGoal()).targetCount).toBe(500);

    const targetActRepo = new ActivityRepository(targetDb);
    const restoredAct = await targetActRepo.getByDateAndDhikr("2026-12-09", "istighfar");
    expect(restoredAct?.count).toBe(12);

    const targetSettings = await new SettingsRepository(targetDb).get();
    expect(targetSettings.favoriteDhikrIds).toEqual(["istighfar"]);
  });

  it("merges backup idempotently without losing existing local records or favorites", async () => {
    const day1 = new Date(2026, 11, 8, 9, 0, 0);
    const day2 = new Date(2026, 11, 9, 9, 0, 0);

    // Source has day1 (tasbih: 33) + favorite "tasbih"
    const srcCounter = new CounterService(sourceDb);
    const { session: s1 } = await srcCounter.loadOrCreateSession(tasbih, day1);
    for (let i = 0; i < 33; i += 1) {
      await srcCounter.increment(s1.id, day1);
    }
    await new SettingsRepository(sourceDb).toggleFavorite("tasbih");
    const exported = await sourceBackup.exportBackup(day2);

    // Target has day2 (istighfar: 20) + favorite "istighfar"
    const tgtCounter = new CounterService(targetDb);
    const { session: s2 } = await tgtCounter.loadOrCreateSession(istighfar, day2);
    for (let i = 0; i < 20; i += 1) {
      await tgtCounter.increment(s2.id, day2);
    }
    await new SettingsRepository(targetDb).toggleFavorite("istighfar");

    // Run merge twice to verify idempotency
    await targetBackup.restoreBackup(exported, "merge");
    await targetBackup.restoreBackup(exported, "merge");

    const targetActRepo = new ActivityRepository(targetDb);
    expect((await targetActRepo.getByDateAndDhikr("2026-12-08", "tasbih"))?.count).toBe(33);
    expect((await targetActRepo.getByDateAndDhikr("2026-12-09", "istighfar"))?.count).toBe(20);

    const targetSettings = await new SettingsRepository(targetDb).get();
    expect(targetSettings.favoriteDhikrIds).toContain("istighfar");
    expect(targetSettings.favoriteDhikrIds).toContain("tasbih");
  });

  it("rejects corrupted JSON and invalid payloads without modifying existing data", async () => {
    const corrupted = parseBackupJson("{ invalid json");
    expect(corrupted.valid).toBe(false);

    const unsupported = parseBackupJson(
      JSON.stringify({
        schemaVersion: 99,
        appVersion: "1.0.0",
        exportedAt: "2026-12-09T00:00:00.000Z",
        data: { settings: null, activities: [], sessions: [], goals: [] },
      })
    );
    expect(unsupported.valid).toBe(false);

    const goalRepo = new GoalRepository(targetDb);
    await goalRepo.setDailyTarget(450);

    await expect(
      targetBackup.restoreBackup({ schemaVersion: 99 }, "replace")
    ).rejects.toBeInstanceOf(ValidationError);

    // Existing data remains completely intact
    expect((await goalRepo.getDailyGoal()).targetCount).toBe(450);
  });
});
