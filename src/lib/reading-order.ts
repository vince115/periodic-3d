import { ELEMENTS } from "@/data/elements";
import { CATEGORY_GUIDES } from "./content";
import { categoryPath, elementPath } from "./stories-nav";

/**
 * Reading order of the /stories section: the ten category guides first,
 * then every element by atomic number. Each entry is its own page.
 */

export interface StoryPage {
  href: string;
  kind: "category" | "element";
  /** Full label, e.g. "鹼金屬" or "26 鐵 Fe". */
  label: string;
}

export const STORY_PAGES: readonly StoryPage[] = [
  ...CATEGORY_GUIDES.map((g) => ({
    href: categoryPath(g.id),
    kind: "category" as const,
    label: g.nameZh,
  })),
  ...ELEMENTS.map((el) => ({
    href: elementPath(el.number),
    kind: "element" as const,
    label: `${el.number} ${el.nameZh} ${el.symbol}`,
  })),
];

const INDEX_BY_HREF = new Map(STORY_PAGES.map((p, i) => [p.href, i]));

export interface StoryPosition {
  index: number;
  total: number;
  previous: StoryPage | null;
  next: StoryPage | null;
}

/** Position of a page in the reading order, or null for pages outside it. */
export function getStoryPosition(href: string): StoryPosition | null {
  const index = INDEX_BY_HREF.get(href);
  if (index === undefined) return null;
  return {
    index,
    total: STORY_PAGES.length,
    previous: STORY_PAGES[index - 1] ?? null,
    next: STORY_PAGES[index + 1] ?? null,
  };
}
