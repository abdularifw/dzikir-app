import type { z } from "zod";
import type { BackupPayload } from "@/types/database";
import { backupPayloadSchema } from "./backup.schema";
import { ValidationError } from "./errors";

export function parseWithSchema<T>(schema: z.ZodType<T>, input: unknown, context: string): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    });
    throw new ValidationError(`Validasi ${context} gagal`, issues);
  }
  return result.data;
}

function findDuplicateKeys(keys: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const key of keys) {
    if (seen.has(key)) {
      duplicates.add(key);
    } else {
      seen.add(key);
    }
  }
  return Array.from(duplicates);
}

export interface BackupValidationResult {
  valid: boolean;
  payload?: BackupPayload;
  errors: string[];
}

/**
 * Validasi menyeluruh terhadap file backup JSON:
 * 1. Validasi struktur & versi schema (Zod).
 * 2. Validasi integritas data (tidak ada duplikasi ID atau duplikasi pasangan (date, dhikrId)).
 */
export function validateBackupIntegrity(rawInput: unknown): BackupValidationResult {
  const parsed = backupPayloadSchema.safeParse(rawInput);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    });
    return { valid: false, errors };
  }

  const payload: BackupPayload = parsed.data;
  const integrityErrors: string[] = [];

  const dupActivityIds = findDuplicateKeys(payload.data.activities.map((a) => a.id));
  if (dupActivityIds.length > 0) {
    integrityErrors.push(`Duplikasi ID aktivitas ditemukan: ${dupActivityIds.join(", ")}`);
  }

  const dupActivityDateDhikr = findDuplicateKeys(
    payload.data.activities.map((a) => `${a.date}::${a.dhikrId}`)
  );
  if (dupActivityDateDhikr.length > 0) {
    integrityErrors.push(
      `Duplikasi entri aktivitas untuk tanggal & dzikir yang sama: ${dupActivityDateDhikr.join(", ")}`
    );
  }

  const dupSessionIds = findDuplicateKeys(payload.data.sessions.map((s) => s.id));
  if (dupSessionIds.length > 0) {
    integrityErrors.push(`Duplikasi ID sesi ditemukan: ${dupSessionIds.join(", ")}`);
  }

  const dupGoalIds = findDuplicateKeys(payload.data.goals.map((g) => g.id));
  if (dupGoalIds.length > 0) {
    integrityErrors.push(`Duplikasi ID target ditemukan: ${dupGoalIds.join(", ")}`);
  }

  const dailyGoals = payload.data.goals.filter((g) => g.type === "daily");
  if (dailyGoals.length > 1) {
    integrityErrors.push("Hanya boleh terdapat satu target harian global.");
  }

  if (integrityErrors.length > 0) {
    return { valid: false, errors: integrityErrors };
  }

  return { valid: true, payload, errors: [] };
}
