import { describe, expect, it } from "vitest";
import { isNavItemActive, MAIN_NAV_ITEMS } from "./nav-items";

describe("MAIN_NAV_ITEMS & isNavItemActive", () => {
  it("defines the 4 main navigation tabs", () => {
    expect(MAIN_NAV_ITEMS.map((item) => item.label)).toEqual([
      "Beranda",
      "Dzikir",
      "Pencapaian",
      "Pengaturan",
    ]);
  });

  it("matches root path strictly for Beranda", () => {
    const home = MAIN_NAV_ITEMS[0]!;
    expect(isNavItemActive("/", home)).toBe(true);
    expect(isNavItemActive("/catalog", home)).toBe(false);
  });

  it("matches catalog and dhikr detail routes under Dzikir tab", () => {
    const catalog = MAIN_NAV_ITEMS[1]!;
    expect(isNavItemActive("/catalog", catalog)).toBe(true);
    expect(isNavItemActive("/dhikr/istighfar", catalog)).toBe(true);
    expect(isNavItemActive("/statistics", catalog)).toBe(false);
  });

  it("matches nested settings routes under Pengaturan tab", () => {
    const settings = MAIN_NAV_ITEMS[3]!;
    expect(isNavItemActive("/settings", settings)).toBe(true);
    expect(isNavItemActive("/settings/backup", settings)).toBe(true);
  });
});
