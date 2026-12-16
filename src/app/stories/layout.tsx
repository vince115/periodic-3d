import { AppShell } from "@/components/layout/AppShell";
import { StoriesNav } from "@/components/stories/StoriesNav";
import { ELEMENT_STORIES, GUIDE_SUMMARIES } from "@/lib/content";

/** Shared frame for the overview, category guides and element pages. */
export default function StoriesLayout({ children }: LayoutProps<"/stories">) {
  return (
    <AppShell activeNavId="element-stories">
      <div className="stories-layout">
        <StoriesNav
          guides={GUIDE_SUMMARIES.map(({ id, nameZh }) => ({ id, nameZh }))}
          storyNumbers={ELEMENT_STORIES.map((s) => s.elementNumber)}
        />
        <main className="stories-main">{children}</main>
      </div>
    </AppShell>
  );
}
