import type Dexie from "dexie";
import type { Transaction } from "dexie";

export interface DatabaseMigrationStep {
  version: number;
  stores: Record<string, string>;
  upgrade?: (tx: Transaction) => Promise<void> | void;
}

export const CURRENT_DB_VERSION = 1;

/**
 * Riwayat skema & migrasi Dexie.
 * Setiap perubahan skema di masa depan wajib menambah entri versi baru
 * tanpa mengubah definisi versi sebelumnya agar migrasi aman.
 */
export const DATABASE_MIGRATIONS: readonly DatabaseMigrationStep[] = [
  {
    version: 1,
    stores: {
      activities: "id, &[date+dhikrId], date, dhikrId, lastActivityAt",
      sessions: "id, dhikrId, date, status, [dhikrId+status], updatedAt",
      settings: "id",
      goals: "id, type, dhikrId, [type+dhikrId]",
    },
  },
];

export function applyDatabaseMigrations(
  db: Dexie,
  migrations: readonly DatabaseMigrationStep[] = DATABASE_MIGRATIONS
): void {
  for (const step of migrations) {
    const version = db.version(step.version).stores(step.stores);
    if (step.upgrade) {
      version.upgrade(step.upgrade);
    }
  }
}
