import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/layout/JsonLd";
import { CategoryStoryPage } from "@/components/stories/CategoryStoryPage";
import { isElementCategoryId } from "@/data/categories";
import { CATEGORY_GUIDES, getCategoryGuide } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { categoryPath, STORIES_HOME } from "@/lib/stories-nav";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_GUIDES.map((g) => ({ id: g.id }));
}

export async function generateMetadata(props: PageProps<"/stories/categories/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const guide = isElementCategoryId(id) ? getCategoryGuide(id) : undefined;
  if (!guide) return {};
  return pageMetadata({
    title: `${guide.nameZh}｜分類導讀｜Periodic 3D`,
    description: guide.definitionZh,
    path: categoryPath(guide.id),
  });
}

export default async function CategoryPage(props: PageProps<"/stories/categories/[id]">) {
  const { id } = await props.params;
  const guide = isElementCategoryId(id) ? getCategoryGuide(id) : undefined;
  if (!guide) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "元素故事", path: STORIES_HOME },
          { name: guide.nameZh, path: categoryPath(guide.id) },
        ])}
      />
      <CategoryStoryPage id={guide.id} />
    </>
  );
}
