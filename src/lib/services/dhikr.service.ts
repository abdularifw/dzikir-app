import { DhikrRepository } from "@/lib/repositories";
import type { Dhikr, DhikrCategory, DhikrCategoryGroup } from "@/types/dhikr";

export interface FilterDhikrParams {
  query?: string;
  categoryId?: string | null;
  onlyFavorites?: boolean;
  favoriteIds?: readonly string[];
}

export class DhikrService {
  private readonly repo: DhikrRepository;

  constructor(repository: DhikrRepository = new DhikrRepository()) {
    this.repo = repository;
  }

  getAllDhikr(): Dhikr[] {
    return this.repo.getAll();
  }

  getDhikrById(id: string): Dhikr | undefined {
    return this.repo.getById(id);
  }

  getCategories(group?: DhikrCategoryGroup): DhikrCategory[] {
    return this.repo.getCategories(group);
  }

  getCategoryById(id: string): DhikrCategory | undefined {
    return this.repo.getCategoryById(id);
  }

  getDhikrCountByCategory(categoryId: string): number {
    return this.repo.getByCategory(categoryId).length;
  }

  filterDhikr(params: FilterDhikrParams): Dhikr[] {
    let result = params.query ? this.repo.search(params.query) : this.repo.getAll();

    if (params.categoryId) {
      result = result.filter((item) => item.categoryIds.includes(params.categoryId!));
    }

    if (params.onlyFavorites) {
      const favSet = new Set(params.favoriteIds ?? []);
      result = result.filter((item) => favSet.has(item.id));
    }

    return result;
  }
}

export const dhikrService = new DhikrService();
