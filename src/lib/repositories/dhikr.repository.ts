import { CATEGORIES_DATA } from "@/data/categories";
import { DHIKR_DATA } from "@/data/dhikr";
import type { Dhikr, DhikrCategory, DhikrCategoryGroup } from "@/types/dhikr";

export class DhikrRepository {
  private readonly items: readonly Dhikr[];
  private readonly categories: readonly DhikrCategory[];

  constructor(
    items: readonly Dhikr[] = DHIKR_DATA,
    categories: readonly DhikrCategory[] = CATEGORIES_DATA
  ) {
    this.items = [...items].sort((a, b) => a.order - b.order);
    this.categories = [...categories].sort((a, b) => a.order - b.order);
  }

  getAll(): Dhikr[] {
    return [...this.items];
  }

  getById(id: string): Dhikr | undefined {
    return this.items.find((item) => item.id === id);
  }

  getBySlug(slug: string): Dhikr | undefined {
    return this.items.find((item) => item.slug === slug);
  }

  getByCategory(categoryId: string): Dhikr[] {
    return this.items.filter((item) => item.categoryIds.includes(categoryId));
  }

  search(query: string): Dhikr[] {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return this.getAll();
    }

    return this.items.filter((item) => {
      return (
        item.name.toLowerCase().includes(normalized) ||
        item.transliteration.toLowerCase().includes(normalized) ||
        item.translation.toLowerCase().includes(normalized) ||
        item.arabic.includes(query.trim())
      );
    });
  }

  getCategories(group?: DhikrCategoryGroup): DhikrCategory[] {
    if (!group) {
      return [...this.categories];
    }
    return this.categories.filter((cat) => cat.group === group);
  }

  getCategoryById(id: string): DhikrCategory | undefined {
    return this.categories.find((cat) => cat.id === id);
  }
}
