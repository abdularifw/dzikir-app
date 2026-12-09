import { z } from "zod";
import { isoTimestampSchema, nonEmptyIdSchema } from "./common.schema";

export const goalTypeSchema = z.enum(["daily", "dhikr"]);

export const goalRecordSchema = z
  .object({
    id: nonEmptyIdSchema,
    type: goalTypeSchema,
    dhikrId: nonEmptyIdSchema.optional(),
    targetCount: z
      .number()
      .int("Target harus bilangan bulat")
      .min(1, "Target minimal 1")
      .max(100000, "Target terlalu besar"),
    isPersonalTarget: z.literal(true),
    createdAt: isoTimestampSchema,
    updatedAt: isoTimestampSchema,
  })
  .superRefine((goal, ctx) => {
    if (goal.type === "dhikr" && !goal.dhikrId) {
      ctx.addIssue({
        code: "custom",
        path: ["dhikrId"],
        message: "Target per-dzikir harus memiliki dhikrId",
      });
    }
    if (goal.type === "daily" && goal.dhikrId) {
      ctx.addIssue({
        code: "custom",
        path: ["dhikrId"],
        message: "Target harian global tidak boleh memiliki dhikrId",
      });
    }
  });

export type GoalRecordInput = z.infer<typeof goalRecordSchema>;
