import Dexie, { type EntityTable } from "dexie";
import type { ActivityRecord, GoalRecord, SessionRecord, SettingsRecord } from "@/types/database";
import { applyDatabaseMigrations, type DatabaseMigrationStep } from "./migrations";

export const DEFAULT_DB_NAME = "dzikir_local_db";

export class DzikirDatabase extends Dexie {
  activities!: EntityTable<ActivityRecord, "id">;
  sessions!: EntityTable<SessionRecord, "id">;
  settings!: EntityTable<SettingsRecord, "id">;
  goals!: EntityTable<GoalRecord, "id">;

  constructor(name: string = DEFAULT_DB_NAME, customMigrations?: readonly DatabaseMigrationStep[]) {
    super(name);
    applyDatabaseMigrations(this, customMigrations);
  }
}

let singletonDb: DzikirDatabase | null = null;

export function getDatabase(): DzikirDatabase {
  if (!singletonDb) {
    singletonDb = new DzikirDatabase();
  }
  return singletonDb;
}

export function resetDatabaseInstance(): void {
  if (singletonDb) {
    singletonDb.close();
    singletonDb = null;
  }
}
