import { z } from "zod";
import { USER_SETTINGS_ID } from "@/types/database";
import { isoTimestampSchema, nonEmptyIdSchema, timeHHmmSchema } from "./common.schema";

export const themePreferenceSchema = z.enum(["light", "dark", "system"]);

export const reminderConfigSchema = z.object({
  id: nonEmptyIdSchema,
  label: z.string().trim().min(1, "Label pengingat wajib diisi").max(80),
  time: timeHHmmSchema,
  enabled: z.boolean(),
  categoryId: nonEmptyIdSchema.optional(),
});

export const settingsRecordSchema = z.object({
  id: z.literal(USER_SETTINGS_ID),
  vibrationEnabled: z.boolean(),
  soundEnabled: z.boolean(),
  theme: themePreferenceSchema,
  remindersEnabled: z.boolean(),
  reminders: z.array(reminderConfigSchema),
  favoriteDhikrIds: z.array(nonEmptyIdSchema),
  updatedAt: isoTimestampSchema,
});

export type SettingsRecordInput = z.infer<typeof settingsRecordSchema>;
