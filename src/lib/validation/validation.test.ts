import { describe, expect, it } from "vitest";
import {
  BACKUP_SCHEMA_VERSION,
  DAILY_GOAL_ID,
  USER_SETTINGS_ID,
  type BackupPayload,
} from "@/types/database";
import {
  activityRecordSchema,
  goalRecordSchema,
  sessionRecordSchema,
  settingsRecordSchema,
  validateBackupIntegrity,
} from "./index";

const NOW = "2026-12-09T05:30:00.000Z";

function createValidBackup(): BackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appVersion: "1.0.0",
    exportedAt: NOW,
    data: {
      settings: {
        id: USER_SETTINGS_ID,
        vibrationEnabled: true,
        soundEnabled: true,
        theme: "light" as const,
        remindersEnabled: false,
        reminders: [{ id: "r1", label: "Dzikir Pagi", time: "05:30", enabled: true }],
        favoriteDhikrIds: ["istighfar"],
        updatedAt: NOW,
      },
      activities: [
        {
          id: "act_1",
          dhikrId: "istighfar",
          date: "2026-12-09",
          count: 33,
          sessionCount: 1,
          lastActivityAt: NOW,
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
      sessions: [
        {
          id: "ses_1",
          dhikrId: "istighfar",
          date: "2026-12-09",
          count: 33,
          target: 100,
          targetKind: "personal" as const,
          status: "active" as const,
          startedAt: NOW,
          updatedAt: NOW,
        },
      ],
      goals: [
        {
          id: DAILY_GOAL_ID,
          type: "daily" as const,
          targetCount: 300,
          isPersonalTarget: true as const,
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
    },
  };
}

describe("Zod schemas", () => {
  it("rejects negative activity count and invalid local date", () => {
    const res = activityRecordSchema.safeParse({
      id: "act_1",
      dhikrId: "istighfar",
      date: "2026-02-30",
      count: -1,
      sessionCount: 0,
      lastActivityAt: NOW,
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(res.success).toBe(false);
  });

  it("validates session record and rejects target < 1", () => {
    const res = sessionRecordSchema.safeParse({
      id: "ses_1",
      dhikrId: "tasbih",
      date: "2026-12-09",
      count: 10,
      target: 0,
      targetKind: "sunnah",
      status: "active",
      startedAt: NOW,
      updatedAt: NOW,
    });
    expect(res.success).toBe(false);
  });

  it("validates settings reminder time HH:mm", () => {
    const invalid = settingsRecordSchema.safeParse({
      ...createValidBackup().data.settings,
      reminders: [{ id: "r1", label: "Pagi", time: "25:99", enabled: true }],
    });
    expect(invalid.success).toBe(false);
  });

  it("enforces dhikrId presence based on goal type", () => {
    const missingDhikrId = goalRecordSchema.safeParse({
      id: "g1",
      type: "dhikr",
      targetCount: 33,
      isPersonalTarget: true,
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(missingDhikrId.success).toBe(false);

    const dailyWithDhikrId = goalRecordSchema.safeParse({
      id: DAILY_GOAL_ID,
      type: "daily",
      dhikrId: "istighfar",
      targetCount: 300,
      isPersonalTarget: true,
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(dailyWithDhikrId.success).toBe(false);
  });
});

describe("validateBackupIntegrity", () => {
  it("accepts a valid backup payload", () => {
    const result = validateBackupIntegrity(createValidBackup());
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.payload?.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
  });

  it("rejects unsupported schema version", () => {
    const payload = { ...createValidBackup(), schemaVersion: 99 };
    const result = validateBackupIntegrity(payload);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("schemaVersion"))).toBe(true);
  });

  it("rejects duplicate (date, dhikrId) pairs in activities", () => {
    const payload = createValidBackup();
    payload.data.activities.push({
      ...payload.data.activities[0]!,
      id: "act_2",
    });
    const result = validateBackupIntegrity(payload);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("tanggal & dzikir"))).toBe(true);
  });

  it("rejects multiple global daily goals", () => {
    const payload = createValidBackup();
    payload.data.goals.push({
      ...payload.data.goals[0]!,
      id: "daily-goal-2",
    });
    const result = validateBackupIntegrity(payload);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("satu target harian"))).toBe(true);
  });
});
