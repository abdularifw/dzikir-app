import { createDefaultSettings, getDatabase, type DzikirDatabase } from "@/lib/db";
import {
  normalizeRepositoryError,
  parseWithSchema,
  settingsRecordSchema,
  ValidationError,
} from "@/lib/validation";
import { USER_SETTINGS_ID, type SettingsRecord } from "@/types/database";

export type SettingsPatch = Partial<Omit<SettingsRecord, "id" | "updatedAt">>;

export class SettingsRepository {
  private readonly db: DzikirDatabase;

  constructor(database: DzikirDatabase = getDatabase()) {
    this.db = database;
  }

  async get(): Promise<SettingsRecord> {
    try {
      const existing = await this.db.settings.get(USER_SETTINGS_ID);
      if (existing) {
        return existing;
      }

      const defaults = createDefaultSettings();
      await this.db.settings.put(defaults);
      return defaults;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal membaca pengaturan pengguna");
    }
  }

  async save(record: SettingsRecord): Promise<SettingsRecord> {
    const validated = parseWithSchema(settingsRecordSchema, record, "pengaturan");
    try {
      await this.db.settings.put(validated);
      return validated;
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal menyimpan pengaturan pengguna");
    }
  }

  async patch(changes: SettingsPatch): Promise<SettingsRecord> {
    try {
      return await this.db.transaction("rw", this.db.settings, async () => {
        const current = (await this.db.settings.get(USER_SETTINGS_ID)) ?? createDefaultSettings();
        const next: SettingsRecord = parseWithSchema(
          settingsRecordSchema,
          {
            ...current,
            ...changes,
            id: USER_SETTINGS_ID,
            updatedAt: new Date().toISOString(),
          },
          "pengaturan"
        );
        await this.db.settings.put(next);
        return next;
      });
    } catch (error) {
      if (error instanceof ValidationError) throw error;
      throw normalizeRepositoryError(error, "Gagal memperbarui pengaturan pengguna");
    }
  }

  async toggleFavorite(dhikrId: string): Promise<SettingsRecord> {
    try {
      return await this.db.transaction("rw", this.db.settings, async () => {
        const current = (await this.db.settings.get(USER_SETTINGS_ID)) ?? createDefaultSettings();
        const exists = current.favoriteDhikrIds.includes(dhikrId);
        const favoriteDhikrIds = exists
          ? current.favoriteDhikrIds.filter((id) => id !== dhikrId)
          : [...current.favoriteDhikrIds, dhikrId];

        const next: SettingsRecord = parseWithSchema(
          settingsRecordSchema,
          {
            ...current,
            favoriteDhikrIds,
            updatedAt: new Date().toISOString(),
          },
          "pengaturan"
        );
        await this.db.settings.put(next);
        return next;
      });
    } catch (error) {
      throw normalizeRepositoryError(error, "Gagal memperbarui daftar dzikir favorit");
    }
  }
}
