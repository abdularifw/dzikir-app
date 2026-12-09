import { appConfig } from "@/lib/config/env";
import {
  createDefaultDailyGoal,
  createDefaultSettings,
  getDatabase,
  initializeDatabase,
  type DzikirDatabase,
} from "@/lib/db";
import {
  ActivityRepository,
  GoalRepository,
  runDatabaseTransaction,
  SessionRepository,
  SettingsRepository,
} from "@/lib/repositories";
import { validateBackupIntegrity, ValidationError } from "@/lib/validation";
import {
  BACKUP_SCHEMA_VERSION,
  DAILY_GOAL_ID,
  USER_SETTINGS_ID,
  type BackupPayload,
} from "@/types/database";

export type RestoreStrategy = "merge" | "replace";

export interface BackupPreviewSummary {
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  activitiesCount: number;
  totalDhikrCount: number;
  sessionsCount: number;
  goalsCount: number;
  hasSettings: boolean;
}

export interface ParsedBackupResult {
  valid: boolean;
  payload?: BackupPayload;
  summary?: BackupPreviewSummary;
  errors: string[];
}

export interface RestoreResult {
  strategy: RestoreStrategy;
  restoredActivities: number;
  restoredSessions: number;
  restoredGoals: number;
  restoredSettings: boolean;
}

export function summarizeBackupPayload(payload: BackupPayload): BackupPreviewSummary {
  const totalDhikrCount = payload.data.activities.reduce((sum, a) => sum + a.count, 0);
  return {
    schemaVersion: payload.schemaVersion,
    appVersion: payload.appVersion,
    exportedAt: payload.exportedAt,
    activitiesCount: payload.data.activities.length,
    totalDhikrCount,
    sessionsCount: payload.data.sessions.length,
    goalsCount: payload.data.goals.length,
    hasSettings: payload.data.settings !== null,
  };
}

export function parseBackupJson(rawText: string): ParsedBackupResult {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      valid: false,
      errors: ["File bukan format JSON yang valid atau file rusak."],
    };
  }

  const validation = validateBackupIntegrity(parsedJson);
  if (!validation.valid || !validation.payload) {
    return {
      valid: false,
      errors: validation.errors,
    };
  }

  return {
    valid: true,
    payload: validation.payload,
    summary: summarizeBackupPayload(validation.payload),
    errors: [],
  };
}

export class BackupService {
  private readonly db: DzikirDatabase;
  private readonly activityRepo: ActivityRepository;
  private readonly sessionRepo: SessionRepository;
  private readonly settingsRepo: SettingsRepository;
  private readonly goalRepo: GoalRepository;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
    this.activityRepo = new ActivityRepository(database);
    this.sessionRepo = new SessionRepository(database);
    this.settingsRepo = new SettingsRepository(database);
    this.goalRepo = new GoalRepository(database);
  }

  /**
   * Mengekspor seluruh data pribadi pengguna dari IndexedDB ke format JSON berversi schema.
   * Master content statis tidak disertakan.
   */
  async exportBackup(nowDate: Date = new Date()): Promise<BackupPayload> {
    await initializeDatabase(this.db);

    const [settings, activities, sessions, goals] = await Promise.all([
      this.settingsRepo.get(),
      this.activityRepo.getAll(),
      this.sessionRepo.getAll(),
      this.goalRepo.getAll(),
    ]);

    return {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      appVersion: appConfig.version,
      exportedAt: nowDate.toISOString(),
      data: {
        settings,
        activities,
        sessions,
        goals,
      },
    };
  }

  serializeBackup(payload: BackupPayload): string {
    return JSON.stringify(payload, null, 2);
  }

  /**
   * Memulihkan data backup secara transaksional (atomik).
   * Validasi dijalankan sebelum menyentuh database agar data eksisting tetap aman bila validasi gagal.
   */
  async restoreBackup(rawPayload: unknown, strategy: RestoreStrategy): Promise<RestoreResult> {
    const validation = validateBackupIntegrity(rawPayload);
    if (!validation.valid || !validation.payload) {
      throw new ValidationError(
        "File backup tidak valid dan proses restore dibatalkan.",
        validation.errors
      );
    }

    const payload = validation.payload;
    await initializeDatabase(this.db);

    return runDatabaseTransaction(
      ["settings", "activities", "sessions", "goals"],
      async () => {
        if (strategy === "replace") {
          await this.db.activities.clear();
          await this.db.sessions.clear();
          await this.db.goals.clear();
          await this.db.settings.clear();

          if (payload.data.activities.length > 0) {
            await this.db.activities.bulkPut(payload.data.activities);
          }
          if (payload.data.sessions.length > 0) {
            await this.db.sessions.bulkPut(payload.data.sessions);
          }

          const hasDailyGoal = payload.data.goals.some((g) => g.type === "daily");
          const goalsToInsert = hasDailyGoal
            ? payload.data.goals
            : [...payload.data.goals, createDefaultDailyGoal()];
          await this.db.goals.bulkPut(goalsToInsert);

          const settingsToInsert = payload.data.settings ?? createDefaultSettings();
          await this.db.settings.put(settingsToInsert);

          return {
            strategy,
            restoredActivities: payload.data.activities.length,
            restoredSessions: payload.data.sessions.length,
            restoredGoals: payload.data.goals.length,
            restoredSettings: payload.data.settings !== null,
          };
        }

        // Strategy: merge (idempoten & non-destruktif)
        for (const incomingAct of payload.data.activities) {
          const existing = await this.db.activities
            .where("[date+dhikrId]")
            .equals([incomingAct.date, incomingAct.dhikrId])
            .first();

          if (!existing) {
            await this.db.activities.put(incomingAct);
          } else {
            const latestTimestamp =
              incomingAct.lastActivityAt > existing.lastActivityAt
                ? incomingAct.lastActivityAt
                : existing.lastActivityAt;
            await this.db.activities.put({
              ...existing,
              count: Math.max(existing.count, incomingAct.count),
              sessionCount: Math.max(existing.sessionCount, incomingAct.sessionCount),
              lastActivityAt: latestTimestamp,
              updatedAt:
                incomingAct.updatedAt > existing.updatedAt
                  ? incomingAct.updatedAt
                  : existing.updatedAt,
            });
          }
        }

        for (const incomingSession of payload.data.sessions) {
          const existing = await this.db.sessions.get(incomingSession.id);
          if (!existing || incomingSession.updatedAt >= existing.updatedAt) {
            await this.db.sessions.put(incomingSession);
          }
        }

        for (const incomingGoal of payload.data.goals) {
          const targetId = incomingGoal.type === "daily" ? DAILY_GOAL_ID : incomingGoal.id;
          const existing = await this.db.goals.get(targetId);
          if (!existing || incomingGoal.updatedAt >= existing.updatedAt) {
            await this.db.goals.put({ ...incomingGoal, id: targetId });
          }
        }

        if (payload.data.settings) {
          const existing = await this.db.settings.get(USER_SETTINGS_ID);
          if (!existing) {
            await this.db.settings.put(payload.data.settings);
          } else {
            const mergedFavorites = Array.from(
              new Set([...existing.favoriteDhikrIds, ...payload.data.settings.favoriteDhikrIds])
            );
            const preferred =
              payload.data.settings.updatedAt >= existing.updatedAt
                ? payload.data.settings
                : existing;
            await this.db.settings.put({
              ...preferred,
              id: USER_SETTINGS_ID,
              favoriteDhikrIds: mergedFavorites,
            });
          }
        }

        return {
          strategy,
          restoredActivities: payload.data.activities.length,
          restoredSessions: payload.data.sessions.length,
          restoredGoals: payload.data.goals.length,
          restoredSettings: payload.data.settings !== null,
        };
      },
      this.db
    );
  }
}

export const backupService = new BackupService();
