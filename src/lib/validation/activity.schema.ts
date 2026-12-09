import { z } from "zod";
import { isoTimestampSchema, localDateSchema, nonEmptyIdSchema } from "./common.schema";

export const activityRecordSchema = z.object({
  id: nonEmptyIdSchema,
  dhikrId: nonEmptyIdSchema,
  date: localDateSchema,
  count: z.number().int("Hitungan harus bilangan bulat").min(0, "Hitungan tidak boleh negatif"),
  sessionCount: z
    .number()
    .int("Jumlah sesi harus bilangan bulat")
    .min(0, "Jumlah sesi tidak boleh negatif"),
  lastActivityAt: isoTimestampSchema,
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
});

export type ActivityRecordInput = z.infer<typeof activityRecordSchema>;
