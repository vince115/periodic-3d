"use client";

import { useId, useState } from "react";
import { ELEMENT_CATEGORIES } from "@/data/categories";
import { ELEMENTS } from "@/data/elements";
import { categoryStyle } from "@/lib/element-colors";
import {
  boardRows,
  elementsInRange,
  PERIOD_LIMITS,
  rangeProblem,
  type GameRange,
  type PeriodLimit,
} from "@/lib/game/range";
import type { ElementCategoryId } from "@/types/element";
import { GameGrid } from "./GameGrid";

interface RangePickerProps {
  initial: GameRange;
  onStart: (range: GameRange) => void;
}

type Kind = GameRange["kind"];

const TABS: { kind: Kind; label: string }[] = [
  { kind: "period", label: "依週期" },
  { kind: "category", label: "依分類" },
  { kind: "custom", label: "自訂" },
];

function periodLabel(upTo: PeriodLimit, count: number): string {
  if (upTo === 2) return `第 1–2 週期（${count}）`;
  if (upTo === 7) return `全部（${count}）`;
  return `到第 ${upTo} 週期（${count}）`;
}

const count = (range: GameRange) => elementsInRange(range, ELEMENTS).length;
const ALL_ROWS = boardRows({ kind: "category", ids: [] });

/** Step one of a round: which elements to play with. Each tab keeps its own choice. */
export function RangePicker({ initial, onStart }: RangePickerProps) {
  const id = useId();
  const [kind, setKind] = useState<Kind>(initial.kind);
  const [upTo, setUpTo] = useState<PeriodLimit>(
    initial.kind === "period" ? initial.upTo : 2,
  );
  const [categories, setCategories] = useState<ElementCategoryId[]>(
    initial.kind === "category" ? initial.ids : [],
  );
  const [custom, setCustom] = useState<number[]>(
    initial.kind === "custom" ? initial.numbers : [],
  );

  const range: GameRange =
    kind === "period"
      ? { kind, upTo }
      : kind === "category"
        ? {
            kind,
            ids: ELEMENT_CATEGORIES.map((c) => c.id).filter((c) =>
              categories.includes(c),
            ),
          }
        : { kind, numbers: [...custom].sort((a, b) => a - b) };
  const problem = rangeProblem(range);

  const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  return (
    <section className="game-picker" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="game-picker__heading" tabIndex={-1} data-focus-target>
        選擇挑戰範圍
      </h2>
      <div role="tablist" aria-label="範圍的選法" className="game-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.kind}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.kind}`}
            aria-selected={kind === tab.kind}
            aria-controls={`${id}-panel`}
            className="game-tab"
            onClick={() => setKind(tab.kind)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${kind}`}
        className="game-picker__panel"
      >
        {kind === "period" && (
          <div className="game-options" role="radiogroup" aria-label="週期範圍">
            {PERIOD_LIMITS.map((limit) => (
              <label key={limit} className="game-option">
                <input
                  type="radio"
                  name={`${id}-period`}
                  checked={upTo === limit}
                  onChange={() => setUpTo(limit)}
                />
                {periodLabel(limit, count({ kind: "period", upTo: limit }))}
              </label>
            ))}
          </div>
        )}

        {kind === "category" && (
          <div
            className="game-options"
            role="group"
            aria-label="分類（可多選）"
          >
            {ELEMENT_CATEGORIES.map((category) => (
              <label
                key={category.id}
                className="game-option"
                style={categoryStyle(category.id)}
              >
                <input
                  type="checkbox"
                  checked={categories.includes(category.id)}
                  onChange={() =>
                    setCategories((list) => toggle(list, category.id))
                  }
                />
                <span aria-hidden className="game-option__dot" />
                {category.labelZh}（
                {count({ kind: "category", ids: [category.id] })}）
              </label>
            ))}
          </div>
        )}

        {kind === "custom" && (
          <div className="game-custom">
            <p className="game-custom__status">
              <span>已選 {custom.length} 個</span>
              <button
                type="button"
                className="game-link-button"
                onClick={() => setCustom([])}
                disabled={custom.length === 0}
              >
                清除
              </button>
            </p>
            <GameGrid
              rows={ALL_ROWS}
              label="點選要挑戰的元素，可使用方向鍵移動"
              renderCell={({ element }, cell) => (
                <button
                  key={element.number}
                  {...cell}
                  type="button"
                  className="element-tile"
                  style={{ ...categoryStyle(element.category), ...cell.style }}
                  aria-label={`${element.number} 號元素 ${element.nameZh}（${element.symbol}）`}
                  aria-pressed={custom.includes(element.number)}
                  data-selected={custom.includes(element.number) || undefined}
                  onClick={() =>
                    setCustom((list) => toggle(list, element.number))
                  }
                >
                  <span className="element-tile__number">{element.number}</span>
                  <span className="element-tile__symbol">{element.symbol}</span>
                  <span className="element-tile__name">{element.nameZh}</span>
                </button>
              )}
            />
          </div>
        )}
      </div>

      <div className="game-picker__start">
        <button
          type="button"
          className="game-primary"
          disabled={problem !== null}
          onClick={() => onStart(range)}
        >
          開始，共 {count(range)} 張
        </button>
        {problem && <p className="game-picker__problem">{problem}</p>}
      </div>
    </section>
  );
}
