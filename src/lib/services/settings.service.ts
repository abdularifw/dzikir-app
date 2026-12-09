import { initializeDatabase } from "@/lib/db";
import { SettingsRepository, type SettingsPatch } from "@/lib/repositories";
import type { SettingsRecord } from "@/types/database";

export class SettingsService {
  private readonly repo: SettingsRepository;

  constructor(repository: SettingsRepository = new SettingsRepository()) {
    this.repo = repository;
  }

  async getSettings(): Promise<SettingsRecord> {
    await initializeDatabase();
    return this.repo.get();
  }

  async updateSettings(patch: SettingsPatch): Promise<SettingsRecord> {
    await initializeDatabase();
    return this.repo.patch(patch);
  }

  async toggleFavorite(dhikrId: string): Promise<SettingsRecord> {
    await initializeDatabase();
    return this.repo.toggleFavorite(dhikrId);
  }
}

export const settingsService = new SettingsService();
