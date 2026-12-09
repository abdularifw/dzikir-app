import { DAILY_GOAL_ID, USER_SETTINGS_ID } from "@/types/database";
import { normalizeRepositoryError } from "@/lib/validation/errors";
import { getDatabase, type DzikirDatabase } from "./database";
import { createDefaultDailyGoal, createDefaultSettings } from "./defaults";
import { CURRENT_DB_VERSION } from "./migrations";

export interface DatabaseInitResult {
  initialized: boolean;
  version: number;
  seededDefaults: {
    settings: boolean;
    dailyGoal: boolean;
  };
}

/**
 * Menginisialisasi IndexedDB dan memastikan default settings serta target harian tersedia.
 * Aman dipanggil berulang kali (idempoten) tanpa menimpa data pengguna yang sudah ada.
 */
export async function initializeDatabase(
  database: DzikirDatabase = getDatabase()
): Promise<DatabaseInitResult> {
  try {
    if (!database.isOpen()) {
      await database.open();
    }

    let seededSettings = false;
    let seededDailyGoal = false;

    await database.transaction("rw", [database.settings, database.goals], async () => {
      const now = new Date().toISOString();

      const existingSettings = await database.settings.get(USER_SETTINGS_ID);
      if (!existingSettings) {
        await database.settings.add(createDefaultSettings(now));
        seededSettings = true;
      }

      const existingDailyGoal = await database.goals.get(DAILY_GOAL_ID);
      if (!existingDailyGoal) {
        await database.goals.add(createDefaultDailyGoal(now));
        seededDailyGoal = true;
      }
    });

    return {
      initialized: true,
      version: database.verno || CURRENT_DB_VERSION,
      seededDefaults: {
        settings: seededSettings,
        dailyGoal: seededDailyGoal,
      },
    };
  } catch (error) {
    throw normalizeRepositoryError(error, "Gagal menginisialisasi database lokal");
  }
}
