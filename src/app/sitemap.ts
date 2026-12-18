import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { STORY_PAGES } from "@/lib/reading-order";
import { STORIES_HOME } from "@/lib/stories-nav";

export const dynamic = "force-static";

/** Every page of the site. No lastModified: there is no reliable date per page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/3d", "/game", STORIES_HOME, ...STORY_PAGES.map((page) => page.href)].map((path) => ({ url: absoluteUrl(path) }));
}
