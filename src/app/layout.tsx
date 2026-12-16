import type { Metadata, Viewport } from "next";
import { Geist_Mono, Lato } from "next/font/google";
import { SITE_ORIGIN } from "@/lib/seo";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Only the footer's "Buy me a coffee" label uses it, so it is not preloaded. */
const lato = Lato({
  variable: "--font-coffee",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  preload: false,
});

/** Titles, descriptions and canonical addresses belong to the pages (src/lib/seo.ts). */
export const metadata: Metadata = { metadataBase: new URL(SITE_ORIGIN) };

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060a14" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant-TW"
      className={`${geistMono.variable} ${lato.variable} h-full antialiased`}
      // data-theme is set by the bootstrap script before hydration.
      suppressHydrationWarning
    >
      <head>
        {/*
          A plain blocking script (not next/script, which queues inline code
          until its runtime loads) so the theme applies before first paint.
          React warns about it only if the root layout re-renders on the
          client, which happens during dev Fast Refresh, not in normal use.
        */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
