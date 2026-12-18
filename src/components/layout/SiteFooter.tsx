import { Coffee } from "lucide-react";

export const SUPPORT_URL = "https://ko-fi.com/vince115";

/**
 * Site footer. The support link matches the one on the author's blog
 * (blog.vince115.workers.dev): a small outlined pill with a coffee cup that
 * leads to Ko-fi. A plain link, so no Ko-fi script or font loads.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer" data-testid="site-footer">
      <div className="site-footer__inner">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <span className="font-semibold text-white">Periodic 3D</span>
          <span className="text-xs text-slate-400">繁體中文互動式元素週期表</span>
          {/* The terms of the bopomofo data, the fonts and the libraries require these notices. */}
          <a href="/third-party-notices.txt" className="text-xs text-slate-400 underline-offset-2 hover:underline">
            授權聲明
          </a>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="support-link"
            data-testid="site-support"
          >
            <Coffee aria-hidden className="size-[13px] shrink-0" />
            Buy me a coffee
            <span className="sr-only">（Ko-fi，另開新分頁）</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
