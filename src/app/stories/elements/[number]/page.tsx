import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/layout/JsonLd";
import { ElementStoryPage } from "@/components/stories/ElementStoryPage";
import { ELEMENTS, getElementByNumber } from "@/data/elements";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { elementPath, STORIES_HOME } from "@/lib/stories-nav";

export const dynamicParams = false;

export function generateStaticParams() {
  return ELEMENTS.map((el) => ({ number: String(el.number) }));
}

export async function generateMetadata(props: PageProps<"/stories/elements/[number]">): Promise<Metadata> {
  const { number } = await props.params;
  const element = getElementByNumber(Number(number));
  if (!element) return {};
  return pageMetadata({
    title: `${element.number} ${element.nameZh}（${element.symbol}）｜元素介紹｜Periodic 3D`,
    description: element.summaryZh,
    path: elementPath(element.number),
  });
}

export default async function ElementPage(props: PageProps<"/stories/elements/[number]">) {
  const { number } = await props.params;
  const element = getElementByNumber(Number(number));
  if (!element) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "元素故事", path: STORIES_HOME },
          { name: `${element.number} ${element.nameZh}`, path: elementPath(element.number) },
        ])}
      />
      <ElementStoryPage number={element.number} />
    </>
  );
}
