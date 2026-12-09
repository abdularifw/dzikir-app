import { getDatabase, type DzikirDatabase } from "@/lib/db";
import { normalizeRepositoryError } from "@/lib/validation";

export type DatabaseTableName = "activities" | "sessions" | "settings" | "goals";

/**
 * Menjalankan operasi multi-tabel secara atomik dalam satu transaksi IndexedDB.
 * Jika terjadi error di tengah jalan, seluruh perubahan akan di-rollback oleh IndexedDB.
 */
export async function runDatabaseTransaction<T>(
  tableNames: readonly DatabaseTableName[],
  operation: () => Promise<T>,
  database: DzikirDatabase = getDatabase()
): Promise<T> {
  const tables = tableNames.map((name) => database[name]);
  try {
    return await database.transaction("rw", tables, operation);
  } catch (error) {
    throw normalizeRepositoryError(error, "Transaksi database gagal dan dibatalkan");
  }
}
