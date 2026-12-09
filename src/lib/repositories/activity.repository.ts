import { getDatabase, type DzikirDatabase } from "@/lib/db";
import { generateId } from "@/lib/utils/date";
import {
  activityRecordSchema,
  normalizeRepositoryError,
  parseWithSchema,
  ValidationError,
} from "@/lib/validation";
import type { ActivityRecord, LocalDateString } from "@/types/database";

export interface AdjustActivityCountParams {
  dhikrId: string;
  date: LocalDateString;
  delta: number;
  incrementSession?: boolean;
  timestamp?: string;
}

export class ActivityRepository {
  private readonly db: DzikirDatabase;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
  }

  async getAll(): Promise<ActivityRecord[]> {
    try {
      return await this.db.activities.toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca seluruh aktivitas dzikir");
    }
  }

  async getById(id: string): Promise<ActivityRecord | undefined> {
    try {
      return await this.db.activities.get(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca aktivitas dzikir");
    }
  }

  async getByDate(date: LocalDateString): Promise<ActivityRecord[]> {
    try {
      return await this.db.activities.where("date").equals(date).toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca aktivitas berdasarkan tanggal");
    }
  }

  async getByDateRange(
    startDate: LocalDateString,
    endDate: LocalDateString
  ): Promise<ActivityRecord[]> {
    try {
      return await this.db.activities
        .where("date")
        .between(startDate, endDate, true, true)
        .toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca aktivitas pada rentang tanggal");
    }
  }

  async getByDateAndDhikr(
    date: LocalDateString,
    dhikrId: string
  ): Promise<ActivityRecord | undefined> {
    try {
      return await this.db.activities.where("[date+dhikrId]").equals([date, dhikrId]).first();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal mencari aktivitas dzikir harian");
    }
  }

  async getRecent(limit: number = 10): Promise<ActivityRecord[]> {
    try {
      return await this.db.activities.orderBy("lastActivityAt").reverse().limit(limit).toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca aktivitas terbaru");
    }
  }

  async upsert(record: ActivityRecord): Promise<ActivityRecord> {
    const validated = parseWithSchema(activityRecordSchema, record, "aktivitas");
    try {
      await this.db.activities.put(validated);
      return validated;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menyimpan aktivitas dzikir");
    }
  }

  /**
   * Menambah atau mengurangi hitungan harian secara atomik untuk pasangan (date, dhikrId).
   * Hitungan dijaga agar tidak pernah kurang dari 0.
   */
  async adjustCount(params: AdjustActivityCountParams): Promise<ActivityRecord> {
    const now = params.timestamp ?? new Date().toISOString();

    try {
      return await this.db.transaction("rw", this.db.activities, async () => {
        const existing = await this.db.activities
          .where("[date+dhikrId]")
          .equals([params.date, params.dhikrId])
          .first();

        if (existing) {
          const nextCount = Math.max(0, existing.count + params.delta);
          const nextSessionCount = params.incrementSession
            ? existing.sessionCount + 1
            : existing.sessionCount;

          const updated: ActivityRecord = parseWithSchema(
            activityRecordSchema,
            {
              ...existing,
              count: nextCount,
              sessionCount: nextSessionCount,
              lastActivityAt: now,
              updatedAt: now,
            },
            "aktivitas"
          );

          await this.db.activities.put(updated);
          return updated;
        }

        const created: ActivityRecord = parseWithSchema(
          activityRecordSchema,
          {
            id: generateId("act"),
            dhikrId: params.dhikrId,
            date: params.date,
            count: Math.max(0, params.delta),
            sessionCount: params.incrementSession ? 1 : params.delta > 0 ? 1 : 0,
            lastActivityAt: now,
            createdAt: now,
            updatedAt: now,
          },
          "aktivitas"
        );

        await this.db.activities.add(created);
        return created;
      });
    } catch (error) {
      if (error instanceof ValidationError) throw error;
      throw normalizeRepositoryError(error, "Gagal memperbarui hitungan aktivitas harian");
    }
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.db.activities.delete(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menghapus aktivitas dzikir");
    }
  }

  async clearAll(): Promise<void> {
    try {
      await this.db.activities.clear();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal mengosongkan tabel aktivitas");
    }
  }
}
