import { z } from "zod";
import { nonEmptyIdSchema } from "./common.schema";

export const dhikrCategoryGroupSchema = z.enum(["time", "virtue"]);

export const dhikrCategorySchema = z.object({
  id: nonEmptyIdSchema,
  slug: nonEmptyIdSchema,
  name: z.string().trim().min(1, "Nama kategori wajib diisi"),
  description: z.string().trim().min(1, "Deskripsi kategori wajib diisi"),
  group: dhikrCategoryGroupSchema,
  icon: z.string().trim().min(1),
  order: z.number().int().min(1),
});

export const referenceTypeSchema = z.enum(["quran", "hadith", "scholar"]);
export const hadithGradeSchema = z.enum(["muttafaq_alaih", "shahih", "hasan"]);

export const referenceSchema = z
  .object({
    type: referenceTypeSchema,
    source: z.string().trim().min(1, "Sumber referensi wajib diisi"),
    citation: z.string().trim().min(1, "Sitasi referensi wajib diisi"),
    hadithGrade: hadithGradeSchema.optional(),
    note: z.string().trim().min(1).optional(),
  })
  .superRefine((ref, ctx) => {
    if (ref.type === "hadith" && !ref.hadithGrade) {
      ctx.addIssue({
        code: "custom",
        path: ["hadithGrade"],
        message: "Referensi hadis wajib mencantumkan derajat hadis",
      });
    }
  });

export const virtueSchema = z.object({
  title: z.string().trim().min(1, "Judul keutamaan wajib diisi"),
  summary: z.string().trim().min(1, "Ringkasan keutamaan wajib diisi"),
  referenceCitation: z.string().trim().min(1).optional(),
});

export const sunnahRepetitionSchema = z.object({
  count: z.number().int().min(1, "Jumlah sunnah minimal 1"),
  note: z.string().trim().min(1, "Keterangan tuntunan sunnah wajib diisi"),
  referenceCitation: z.string().trim().min(1, "Dalil jumlah sunnah wajib dicantumkan"),
});

export const dhikrSchema = z.object({
  id: nonEmptyIdSchema,
  slug: nonEmptyIdSchema,
  name: z.string().trim().min(1, "Nama dzikir wajib diisi"),
  arabic: z.string().trim().min(1, "Bacaan Arab wajib diisi"),
  transliteration: z.string().trim().min(1, "Transliterasi wajib diisi"),
  translation: z.string().trim().min(1, "Terjemahan wajib diisi"),
  explanation: z.string().trim().min(1, "Penjelasan wajib diisi"),
  virtues: z.array(virtueSchema).min(1, "Minimal 1 informasi keutamaan wajib ada"),
  references: z.array(referenceSchema).min(1, "Minimal 1 referensi terverifikasi wajib ada"),
  categoryIds: z.array(nonEmptyIdSchema).min(1, "Minimal 1 kategori wajib dipilih"),
  sunnahRepetition: sunnahRepetitionSchema.optional(),
  defaultPersonalTarget: z.number().int().min(1, "Target pribadi default minimal 1"),
  order: z.number().int().min(1),
});
