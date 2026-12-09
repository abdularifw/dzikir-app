export type DhikrCategoryGroup = "time" | "virtue";

export interface DhikrCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  group: DhikrCategoryGroup;
  icon: string;
  order: number;
}

export type ReferenceType = "quran" | "hadith" | "scholar";

export type HadithGrade = "muttafaq_alaih" | "shahih" | "hasan";

export interface Reference {
  type: ReferenceType;
  source: string;
  citation: string;
  hadithGrade?: HadithGrade;
  note?: string;
}

export interface Virtue {
  title: string;
  summary: string;
  referenceCitation?: string;
}

/**
 * Jumlah pengulangan yang memiliki tuntunan khusus dari dalil Sunnah.
 * Selalu dipisahkan dari target pribadi pengguna.
 */
export interface SunnahRepetition {
  count: number;
  note: string;
  referenceCitation: string;
}

export interface Dhikr {
  id: string;
  slug: string;
  name: string;
  arabic: string;
  transliteration: string;
  translation: string;
  explanation: string;
  virtues: Virtue[];
  references: Reference[];
  categoryIds: string[];
  sunnahRepetition?: SunnahRepetition;
  defaultPersonalTarget: number;
  order: number;
}
