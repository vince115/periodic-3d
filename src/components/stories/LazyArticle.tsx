"use client";

import { useEffect, useState } from "react";
import { categoryPath, elementPath } from "@/lib/stories-nav";
import type { default as ExplorerArticle, ExplorerArticleProps } from "./ExplorerArticle";

let Loaded: typeof ExplorerArticle | undefined;

async function loadArticle() {
  Loaded ??= (await import("./ExplorerArticle")).default;
  return Loaded;
}

/** Starts the download when the reader reaches for an article, so it usually opens at once. */
export function preloadArticle() {
  loadArticle().catch(() => {}); // a failure is shown when the article is opened
}

/**
 * ExplorerArticle, downloaded when first needed. Not next/dynamic: that shows its placeholder for 0.3 s even when the
 * article is already there, and never retries a failed download.
 */
export function LazyArticle(props: ExplorerArticleProps) {
  const [Article, setArticle] = useState(() => Loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (Article) return;
    loadArticle().then(
      (component) => setArticle(() => component),
      () => setFailed(true),
    );
  }, [Article]);

  if (Article) return <Article {...props} />;
  const { reading } = props;
  if (failed) {
    return (
      <div className="flex flex-col items-start gap-3 text-sm text-slate-300" role="alert">
        <p>文章載入失敗，請檢查網路連線。</p>
        <a
          href={reading.kind === "category" ? categoryPath(reading.id) : elementPath(reading.number)}
          className="scene-fallback-action"
        >
          開啟文章頁面
        </a>
      </div>
    );
  }
  // Tall, so that scrolling the panel into view leaves room for the article.
  return (
    <p className="grid min-h-[60vh] place-items-center text-sm text-slate-400" role="status">
      正在載入文章…
    </p>
  );
}
