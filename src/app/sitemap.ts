import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { STORIES_HOME, STORY_PAGES } from "@/lib/stories-nav";

export const dynamic = "force-static";

/** Every page of the site. No lastModified: there is no reliable date per page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/3d", STORIES_HOME, ...STORY_PAGES.map((page) => page.href)].map((path) => ({ url: absoluteUrl(path) }));
}
