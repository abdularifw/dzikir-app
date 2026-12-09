import { describe, expect, it } from "vitest";
import {
  formatIndonesianDate,
  generateId,
  getPastLocalDates,
  isValidLocalDateString,
  parseLocalDateString,
  toLocalDateString,
} from "./date";

describe("date utilities", () => {
  it("formats local date as YYYY-MM-DD without UTC drift", () => {
    const localMidnight = new Date(2026, 11, 9, 0, 5, 0); // 9 Dec 2026 00:05 local
    expect(toLocalDateString(localMidnight)).toBe("2026-12-09");
  });

  it("validates real calendar dates and rejects invalid ones", () => {
    expect(isValidLocalDateString("2026-12-09")).toBe(true);
    expect(isValidLocalDateString("2024-02-29")).toBe(true); // leap year
    expect(isValidLocalDateString("2026-02-29")).toBe(false); // non-leap year
    expect(isValidLocalDateString("2026-02-30")).toBe(false);
    expect(isValidLocalDateString("2026-13-01")).toBe(false);
    expect(isValidLocalDateString("09-12-2026")).toBe(false);
  });

  it("returns past N local dates ordered oldest to newest", () => {
    const ref = new Date(2026, 2, 2); // 2 Mar 2026
    expect(getPastLocalDates(4, ref)).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
    ]);
  });

  it("parses and formats Indonesian readable date", () => {
    const parsed = parseLocalDateString("2026-12-09");
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(9);
    expect(formatIndonesianDate("2026-12-09")).toContain("2026");
  });

  it("generates unique prefixed IDs", () => {
    const a = generateId("act");
    const b = generateId("act");
    expect(a.startsWith("act_")).toBe(true);
    expect(a).not.toBe(b);
  });
});
