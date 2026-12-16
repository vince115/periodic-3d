import { JsonLd } from "@/components/layout/JsonLd";
import { StoriesOverview } from "@/components/stories/StoriesOverview";
import { GUIDE_SUMMARIES, STORY_TITLES } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { STORIES_HOME } from "@/lib/stories-nav";

export const metadata = pageMetadata({
  title: "元素故事｜Periodic 3D",
  description: "先讀元素分類導讀，再逐一認識 118 種元素，附參考來源與查核狀態。",
  path: STORIES_HOME,
});

export default function StoriesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "元素故事", path: STORIES_HOME }])} />
      <StoriesOverview guides={GUIDE_SUMMARIES} storyTitles={STORY_TITLES} />
    </>
  );
}
