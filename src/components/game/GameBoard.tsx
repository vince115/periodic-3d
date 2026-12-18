"use client";

import { ELEMENTS } from "@/data/elements";
import { categoryStyle } from "@/lib/element-colors";
import { ACTINIDE_ROW, getGridPosition, LANTHANIDE_ROW } from "@/lib/element-layout";
import { GameGrid } from "./GameGrid";

interface GameBoardProps {
  rows: readonly number[];
  placed: ReadonlySet<number>;
  /** Atomic number of the home cell that was just tried by mistake. */
  missCell: number | null;
  onPlace: (cell: number) => void;
}

/** The f-block rows start in column 3: their cells are counted from there. */
const F_ROW_FIRST_COLUMN = 3;

/** Name of a cell before its card is placed: where it is, never what belongs there. */
export function emptyCellLabel(row: number, column: number): string {
  if (row === LANTHANIDE_ROW) return `鑭系第 ${column - F_ROW_FIRST_COLUMN + 1} 格`;
  if (row === ACTINIDE_ROW) return `錒系第 ${column - F_ROW_FIRST_COLUMN + 1} 格`;
  return `第 ${row} 列第 ${column} 行的空格`;
}

/** Atomic number of the board cell at a screen point, for dropping a dragged card. */
export function cellAtPoint(x: number, y: number): number | null {
  const pos = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-game-board] [data-pos]")?.dataset.pos;
  if (!pos) return null;
  return HOME_CELLS.get(pos) ?? null;
}

/** "row-column" → atomic number of the element whose home cell that is. */
const HOME_CELLS = new Map<string, number>(
  ELEMENTS.map((element) => {
    const { row, column } = getGridPosition(element);
    return [`${row}-${column}`, element.number] as const;
  }),
);

/**
 * Every element in the drawn rows has a home cell. Unplaced cells all look the same and all
 * accept the card; placed ones show the element and ignore clicks (aria-disabled keeps them
 * reachable with the keyboard).
 */
export function GameBoard({ rows, placed, missCell, onPlace }: GameBoardProps) {
  return (
    <div data-game-board>
      <GameGrid
        rows={rows}
        label="週期表棋盤，可使用方向鍵移動，Enter 放下手上的卡片"
        renderCell={({ element, row, column }, cell) => {
          if (placed.has(element.number)) {
            return (
              <button
                key={element.number}
                {...cell}
                type="button"
                aria-disabled="true"
                aria-label={`${element.number} 號元素 ${element.nameZh}`}
                className="element-tile game-placed"
                style={{ ...categoryStyle(element.category), ...cell.style }}
              >
                <span className="element-tile__number">{element.number}</span>
                <span className="element-tile__symbol">{element.symbol}</span>
              </button>
            );
          }
          return (
            <button
              key={element.number}
              {...cell}
              type="button"
              aria-label={emptyCellLabel(row, column)}
              className="game-slot"
              data-miss={missCell === element.number || undefined}
              onClick={() => onPlace(element.number)}
            />
          );
        }}
      />
    </div>
  );
}
