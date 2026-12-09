import { z } from "zod";
import { BACKUP_SCHEMA_VERSION } from "@/types/database";
import { activityRecordSchema } from "./activity.schema";
import { isoTimestampSchema } from "./common.schema";
import { goalRecordSchema } from "./goal.schema";
import { sessionRecordSchema } from "./session.schema";
import { settingsRecordSchema } from "./settings.schema";

export const SUPPORTED_BACKUP_SCHEMA_VERSIONS: readonly number[] = [BACKUP_SCHEMA_VERSION];

export const backupDataSchema = z.object({
  settings: settingsRecordSchema.nullable(),
  activities: z.array(activityRecordSchema),
  sessions: z.array(sessionRecordSchema),
  goals: z.array(goalRecordSchema),
});

export const backupPayloadSchema = z.object({
  schemaVersion: z
    .number()
    .int()
    .refine((v) => SUPPORTED_BACKUP_SCHEMA_VERSIONS.includes(v), {
      message: `Versi schema backup tidak didukung. Versi yang didukung: ${SUPPORTED_BACKUP_SCHEMA_VERSIONS.join(", ")}`,
    }),
  appVersion: z.string().trim().min(1, "Versi aplikasi wajib ada"),
  exportedAt: isoTimestampSchema,
  data: backupDataSchema,
});

export type BackupPayloadInput = z.infer<typeof backupPayloadSchema>;
