import { z } from "zod";
import { isValidLocalDateString } from "@/lib/utils/date";

export const nonEmptyIdSchema = z
  .string()
  .trim()
  .min(1, "ID tidak boleh kosong")
  .max(128, "ID terlalu panjang");

export const localDateSchema = z.string().refine(isValidLocalDateString, {
  message: "Tanggal harus berformat YYYY-MM-DD yang valid",
});

export const isoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Timestamp ISO tidak valid",
});

export const timeHHmmSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Waktu harus berformat HH:mm (00:00 - 23:59)");
