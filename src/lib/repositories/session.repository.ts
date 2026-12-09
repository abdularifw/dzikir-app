import { getDatabase, type DzikirDatabase } from "@/lib/db";
import { normalizeRepositoryError, parseWithSchema, sessionRecordSchema } from "@/lib/validation";
import type { LocalDateString, SessionRecord } from "@/types/database";

export class SessionRepository {
  private readonly db: DzikirDatabase;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
  }

  async getAll(): Promise<SessionRecord[]> {
    try {
      return await this.db.sessions.toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca daftar sesi dzikir");
    }
  }

  async getById(id: string): Promise<SessionRecord | undefined> {
    try {
      return await this.db.sessions.get(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca sesi dzikir");
    }
  }

  async getActiveByDhikrId(dhikrId: string): Promise<SessionRecord | undefined> {
    try {
      const matches = await this.db.sessions
        .where("[dhikrId+status]")
        .equals([dhikrId, "active"])
        .toArray();

      if (matches.length === 0) return undefined;
      return matches.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal mencari sesi aktif dzikir");
    }
  }

  async getByDate(date: LocalDateString): Promise<SessionRecord[]> {
    try {
      return await this.db.sessions.where("date").equals(date).toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca sesi berdasarkan tanggal");
    }
  }

  async getRecent(limit: number = 10): Promise<SessionRecord[]> {
    try {
      return await this.db.sessions.orderBy("updatedAt").reverse().limit(limit).toArray();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca sesi terbaru");
    }
  }

  async create(record: SessionRecord): Promise<SessionRecord> {
    const validated = parseWithSchema(sessionRecordSchema, record, "sesi");
    try {
      await this.db.sessions.add(validated);
      return validated;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membuat sesi dzikir");
    }
  }

  async upsert(record: SessionRecord): Promise<SessionRecord> {
    const validated = parseWithSchema(sessionRecordSchema, record, "sesi");
    try {
      await this.db.sessions.put(validated);
      return validated;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menyimpan sesi dzikir");
    }
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.db.sessions.delete(id);
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menghapus sesi dzikir");
    }
  }

  async clearAll(): Promise<void> {
    try {
      await this.db.sessions.clear();
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal mengosongkan tabel sesi");
    }
  }
}
