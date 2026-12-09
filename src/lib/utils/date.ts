import type { LocalDateString } from "@/types";

const LOCAL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Format Date ke YYYY-MM-DD berdasarkan zona waktu lokal perangkat (bukan UTC).
 */
export function toLocalDateString(date: Date = new Date()): LocalDateString {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validasi format YYYY-MM-DD dan memastikan tanggal kalender nyata (mis. menolak 2026-02-30).
 */
export function isValidLocalDateString(value: string): boolean {
  const match = LOCAL_DATE_REGEX.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
  );
}

/**
 * Parsing YYYY-MM-DD menjadi Date lokal pada pukul 00:00:00.
 */
export function parseLocalDateString(value: LocalDateString): Date {
  const match = LOCAL_DATE_REGEX.exec(value);
  if (!match || !isValidLocalDateString(value)) {
    throw new Error(`Invalid local date string: ${value}`);
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/**
 * Menghasilkan daftar N tanggal lokal terakhir (termasuk referenceDate), urut dari terlama ke terbaru.
 */
export function getPastLocalDates(
  days: number,
  referenceDate: Date = new Date()
): LocalDateString[] {
  if (days <= 0) return [];
  const dates: LocalDateString[] = [];
  const base = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    dates.push(toLocalDateString(d));
  }

  return dates;
}

/**
 * Format tanggal lokal ke format Indonesia yang mudah dibaca (mis. "9 Desember 2026").
 */
export function formatIndonesianDate(dateOrStr: Date | LocalDateString): string {
  const date = typeof dateOrStr === "string" ? parseLocalDateString(dateOrStr) : dateOrStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Generator ID unik lokal tanpa dependensi eksternal.
 */
export function generateId(prefix?: string): string {
  const uuid =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  return prefix ? `${prefix}_${uuid}` : uuid;
}
