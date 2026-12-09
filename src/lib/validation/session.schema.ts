import { z } from "zod";
import { isoTimestampSchema, localDateSchema, nonEmptyIdSchema } from "./common.schema";

export const sessionStatusSchema = z.enum(["active", "completed", "reset"]);
export const targetKindSchema = z.enum(["sunnah", "personal"]);

export const sessionRecordSchema = z.object({
  id: nonEmptyIdSchema,
  dhikrId: nonEmptyIdSchema,
  date: localDateSchema,
  count: z.number().int("Hitungan harus bilangan bulat").min(0, "Hitungan tidak boleh negatif"),
  target: z.number().int("Target harus bilangan bulat").min(1, "Target minimal 1"),
  targetKind: targetKindSchema,
  status: sessionStatusSchema,
  startedAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
  completedAt: isoTimestampSchema.optional(),
});

export type SessionRecordInput = z.infer<typeof sessionRecordSchema>;
