import type { DhikrCategory } from "@/types/dhikr";
import rawCategories from "./categories.json";

export const CATEGORIES_DATA: readonly DhikrCategory[] = rawCategories as DhikrCategory[];
