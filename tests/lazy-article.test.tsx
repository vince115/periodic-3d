import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import type { Reading } from "@/components/stories/ExplorerArticle";

const props = {
  reading: { kind: "story", number: 79 } as Reading,
  onBack: () => {},
  onSelectElement: () => {},
  onOpenCategory: () => {},
};

beforeEach(() => {
  vi.resetModules();
  vi.doUnmock("@/components/stories/ExplorerArticle");
});

it("shows a preloaded article at once, without a placeholder", async () => {
  const { LazyArticle, preloadArticle } = await import("@/components/stories/LazyArticle");
  const first = render(<LazyArticle {...props} />);
  expect(screen.getByRole("status")).toHaveTextContent("正在載入文章");
  await screen.findByRole("article");
  first.unmount();

  preloadArticle();
  render(<LazyArticle {...props} />);
  expect(screen.getByRole("article")).toBeInTheDocument();
});

it("links to the article's page when the download fails", async () => {
  vi.doMock("@/components/stories/ExplorerArticle", () => {
    throw new Error("offline");
  });
  const { LazyArticle } = await import("@/components/stories/LazyArticle");
  render(<LazyArticle {...props} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("文章載入失敗");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/stories/elements/79");
});
