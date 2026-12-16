"use client";

import { getCategoryGuide, getElementStory } from "@/lib/content";
import type { ElementCategoryId } from "@/types/element";
import { ArticleView, type ArticleLinks } from "./ArticleView";

export type Reading = { kind: "category"; id: ElementCategoryId } | { kind: "story"; number: number };

export interface ExplorerArticleProps extends Required<Pick<ArticleLinks, "onSelectElement" | "onOpenCategory">> {
  reading: Reading;
  onBack: () => void;
  backLabel?: string;
}

/** An article inside the explorer's panel. Brings every article with it, so use it through LazyArticle. */
export default function ExplorerArticle({ reading, onOpenCategory, ...common }: ExplorerArticleProps) {
  return reading.kind === "category" ? (
    <ArticleView kind="category" guide={getCategoryGuide(reading.id)!} {...common} />
  ) : (
    <ArticleView kind="story" story={getElementStory(reading.number)!} onOpenCategory={onOpenCategory} {...common} />
  );
}
