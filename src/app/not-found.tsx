import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { STORIES_HOME } from "@/lib/stories-nav";

export const metadata: Metadata = { title: "找不到頁面｜Periodic 3D" };

/** Exported as 404.html; the host answers every unknown address with it and status 404 (wrangler.jsonc). */
export default function NotFound() {
  return (
    <AppShell>
      <main className="flex w-full flex-col items-start gap-5 px-4 py-5 sm:px-6 lg:py-6">
        <div>
          <p className="text-sm text-slate-400">錯誤 404</p>
          <h1 className="mt-1 text-2xl font-[653] leading-8 text-white">找不到這個頁面</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            網址可能打錯，或頁面已經移動。週期表共有 118 種元素，可以從下面的入口找到每一種。
          </p>
          <Link href="/" className="story-start">
            回到首頁的元素週期表
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <nav aria-label="其他入口" className="breadcrumbs">
          <Link href="/3d" className="hover:underline">
            3D 週期表
          </Link>
          <span aria-hidden>·</span>
          <Link href={STORIES_HOME} className="hover:underline">
            元素故事
          </Link>
        </nav>
      </main>
    </AppShell>
  );
}
