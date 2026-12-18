import { PeriodicTableGame } from "@/components/game/PeriodicTableGame";
import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "週期表遊戲｜Periodic 3D",
  description: "抽出元素卡，放到週期表上正確的位置。可依週期、分類或自選元素決定挑戰範圍。",
  path: "/game",
});

export default function GamePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "週期表遊戲", path: "/game" }])} />
      <header className="game-intro">
        <h1 className="game-intro__title">週期表遊戲</h1>
        <p className="game-intro__text">
          每次抽一張元素卡，點週期表上它該在的格子。放錯了卡片會留在手上，放對了格子就會亮起來。
        </p>
      </header>
      <PeriodicTableGame />
    </>
  );
}
