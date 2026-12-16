import type { Metadata } from "next";
import { homepage } from "../../package.json";

/** Public address of the site, without a trailing slash ("homepage" in package.json). */
export const SITE_ORIGIN = homepage;
export const SITE_NAME = "Periodic 3D";
export const HOME_TITLE = "Periodic 3D｜互動式元素週期表";
export const HOME_DESCRIPTION = "繁體中文互動式元素週期表：118 種元素的原子量、分類、電子排布與殼層分布。";

/** One picture for every page; element photos have their own licences, so previews do not reuse them. */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Periodic 3D 元素週期表" } as const;

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_ORIGIN}/` : SITE_ORIGIN + path;
}

/** Title, description, canonical address and link preview of one page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "zh_TW", title, description, url, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
  };
}

export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "互動式元素週期表",
  description: HOME_DESCRIPTION,
  url: absoluteUrl("/"),
  inLanguage: "zh-Hant-TW",
} as const;

/** The trail from the home page; every step is a real page of the site. */
export function breadcrumbJsonLd(trail: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "元素週期表", path: "/" }, ...trail].map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}
