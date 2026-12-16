import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "3D 週期表｜Periodic 3D",
  description: "以週期表、球體、螺旋與格狀排列，在立體場景中探索 118 種元素。",
  path: "/3d",
});

/** The 3D table is rendered by the (explorer) layout; this route only selects it. */
export default function PeriodicTable3DPage() {
  return <JsonLd data={breadcrumbJsonLd([{ name: "3D 週期表", path: "/3d" }])} />;
}
