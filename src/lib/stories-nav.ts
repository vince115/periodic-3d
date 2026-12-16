import { ELEMENTS } from "@/data/elements";
import type { ChemicalElement, ElementCategoryId } from "@/types/element";

/** Addresses and groupings of the /stories section. */

export const STORIES_HOME = "/stories";
export const categoryPath = (id: ElementCategoryId) => `/stories/categories/${id}`;
export const elementPath = (number: number) => `/stories/elements/${number}`;

/** Elements carrying a category tag (primary or secondary), by atomic number. */
export function elementsInCategory(id: ElementCategoryId): ChemicalElement[] {
  return ELEMENTS.filter((el) => el.categoryTags.some((t) => t.id === id));
}

/** Element index pages on the overview: one page per period. */
export const PERIODS = [1, 2, 3, 4, 5, 6, 7] as const;

export function elementsInPeriod(period: number): ChemicalElement[] {
  return ELEMENTS.filter((el) => el.period === period);
}
