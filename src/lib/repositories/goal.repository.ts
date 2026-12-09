import { createDefaultDailyGoal, getDatabase, type DzikirDatabase } from "@/lib/db";
import {
  goalRecordSchema,
  normalizeRepositoryError,
  parseWithSchema,
  ValidationError,
} from "@/lib/validation";
import { DAILY_GOAL_ID, type GoalRecord } from "@/types/database";

export class GoalRepository {
  private readonly db: DzikirDatabase;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
  }

  async getAll(): Promise<GoalRecord[]> {
    try {
      return await this.db.goals.toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca daftar target pribadi");
    }
  }

  async getById(id: string): Promise<GoalRecord | undefined> {
    try {
      return await this.db.goals.get(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca target pribadi");
    }
  }

  async getDailyGoal(): Promise<GoalRecord> {
    try {
      const existing = await this.db.goals.get(DAILY_GOAL_ID);
      if (existing) {
        return existing;
      }

      const defaults = createDefaultDailyGoal();
      await this.db.goals.put(defaults);
      return defaults;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca target harian");
    }
  }

  async setDailyTarget(targetCount: number): Promise<GoalRecord> {
    try {
      return await this.db.transaction("rw", this.db.goals, async () => {
        const now = new Date().toISOString();
        const existing = await this.db.goals.get(DAILY_GOAL_ID);
        const next = parseWithSchema(
          goalRecordSchema,
          {
            id: DAILY_GOAL_ID,
            type: "daily",
            targetCount,
            isPersonalTarget: true,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          },
          "target harian"
        );
        await this.db.goals.put(next);
        return next;
      });
    } catch (error) {
      if (error instanceof ValidationError) throw error;
      throw normalizeRepositoryError(error, "Gagal menyimpan target harian");
    }
  }

  async getDhikrGoal(dhikrId: string): Promise<GoalRecord | undefined> {
    try {
      return await this.db.goals.where("[type+dhikrId]").equals(["dhikr", dhikrId]).first();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca target dzikir");
    }
  }

  async setDhikrTarget(dhikrId: string, targetCount: number): Promise<GoalRecord> {
    try {
      return await this.db.transaction("rw", this.db.goals, async () => {
        const now = new Date().toISOString();
        const id = `goal-dhikr-${dhikrId}`;
        const existing = await this.db.goals.get(id);
        const next = parseWithSchema(
          goalRecordSchema,
          {
            id,
            type: "dhikr",
            dhikrId,
            targetCount,
            isPersonalTarget: true,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          },
          "target dzikir"
        );
        await this.db.goals.put(next);
        return next;
      });
    } catch (error) {
      if (error instanceof ValidationError) throw error;
      throw normalizeRepositoryError(error, "Gagal menyimpan target dzikir");
    }
  }

  async upsert(record: GoalRecord): Promise<GoalRecord> {
    const validated = parseWithSchema(goalRecordSchema, record, "target");
    try {
      await this.db.goals.put(validated);
      return validated;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menyimpan target");
    }
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.db.goals.delete(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menghapus target");
    }
  }

  async clearAll(): Promise<void> {
    try {
      await this.db.goals.clear();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal mengosongkan tabel target");
    }
  }
}
