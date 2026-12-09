import { describe, expect, it } from "vitest";
import { CATEGORIES_DATA } from "@/data/categories";
import { DHIKR_DATA } from "@/data/dhikr";
import { DhikrRepository } from "@/lib/repositories";
import { dhikrCategorySchema, dhikrSchema } from "@/lib/validation";

describe("Master Dhikr & Category Content Integrity", () => {
  it("validates every category against dhikrCategorySchema with unique IDs and slugs", () => {
    expect(CATEGORIES_DATA.length).toBeGreaterThanOrEqual(12);

    const ids = new Set<string>();
    const slugs = new Set<string>();

    for (const category of CATEGORIES_DATA) {
      const parsed = dhikrCategorySchema.safeParse(category);
      expect(parsed.success, `Invalid category ${category.id}`).toBe(true);
      expect(ids.has(category.id)).toBe(false);
      expect(slugs.has(category.slug)).toBe(false);
      ids.add(category.id);
      slugs.add(category.slug);
    }

    const timeCategories = CATEGORIES_DATA.filter((c) => c.group === "time");
    const virtueCategories = CATEGORIES_DATA.filter((c) => c.group === "virtue");
    expect(timeCategories).toHaveLength(5);
    expect(virtueCategories).toHaveLength(7);
  });

  it("validates every dhikr item against dhikrSchema with verifiable references and unique IDs", () => {
    expect(DHIKR_DATA.length).toBeGreaterThanOrEqual(16);

    const categoryIds = new Set(CATEGORIES_DATA.map((c) => c.id));
    const dhikrIds = new Set<string>();
    const dhikrSlugs = new Set<string>();

    for (const item of DHIKR_DATA) {
      const parsed = dhikrSchema.safeParse(item);
      expect(parsed.success, `Invalid dhikr ${item.id}`).toBe(true);
      expect(dhikrIds.has(item.id)).toBe(false);
      expect(dhikrSlugs.has(item.slug)).toBe(false);
      dhikrIds.add(item.id);
      dhikrSlugs.add(item.slug);

      // Every categoryId must exist in CATEGORIES_DATA
      for (const catId of item.categoryIds) {
        expect(categoryIds.has(catId), `Unknown categoryId ${catId} on ${item.id}`).toBe(true);
      }

      // Every hadith reference must specify hadithGrade
      for (const ref of item.references) {
        if (ref.type === "hadith") {
          expect(ref.hadithGrade, `Missing hadithGrade on ${item.id}`).toBeDefined();
        }
      }
    }
  });

  it("ensures every defined category has at least one dhikr item", () => {
    const repo = new DhikrRepository();
    for (const category of repo.getCategories()) {
      const items = repo.getByCategory(category.id);
      expect(items.length, `Category ${category.id} has no dhikr items`).toBeGreaterThan(0);
    }
  });

  it("supports default DhikrRepository lookup and search across Indonesian, transliteration, and Arabic", () => {
    const repo = new DhikrRepository();

    expect(repo.getById("istighfar")?.transliteration).toBe("Astaghfirullah");
    expect(repo.getBySlug("ayat-kursi")?.name).toBe("Ayat Kursi");
    expect(repo.search("Subhanallah").length).toBeGreaterThanOrEqual(2);
    expect(repo.search("أَسْتَغْفِرُ").some((d) => d.id === "istighfar")).toBe(true);
    expect(repo.search("perbendaharaan").length).toBe(0); // search is on name/transliteration/translation/arabic
    expect(repo.search("Tiada daya").some((d) => d.id === "hauqalah")).toBe(true);
  });
});
