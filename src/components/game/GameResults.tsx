import { useId } from "react";
import { ELEMENTS } from "@/data/elements";
import type { SessionSummary } from "@/lib/game/session";

interface GameResultsProps {
  summary: SessionSummary;
  onReplay: () => void;
  onChangeRange: () => void;
}

export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} 秒`;
  return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
}

export function GameResults({ summary, onReplay, onChangeRange }: GameResultsProps) {
  const id = useId();
  return (
    <section className="game-results" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="game-results__heading" tabIndex={-1} data-focus-target>
        完成！
      </h2>
      <div className="game-results__stats">
        <p>用時 {formatDuration(summary.elapsedMs)}</p>
        <p>放錯 {summary.totalMistakes} 次</p>
      </div>
      {summary.worst.length > 0 ? (
        <div>
          <h3 id={`${id}-worst`} className="game-results__subheading">
            最常放錯
          </h3>
          <ol aria-labelledby={`${id}-worst`} className="game-results__worst">
            {summary.worst.map(({ number, count }) => {
              const element = ELEMENTS.find((e) => e.number === number)!;
              return (
                <li key={number}>
                  {element.nameZh}（{element.symbol}）<span className="game-results__count">{count} 次</span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <p className="game-results__perfect">全部一次就放對</p>
      )}
      <div className="game-results__actions">
        <button type="button" className="game-primary" onClick={onReplay}>
          再玩一次
        </button>
        <button type="button" className="game-secondary" onClick={onChangeRange}>
          換範圍
        </button>
      </div>
    </section>
  );
}
