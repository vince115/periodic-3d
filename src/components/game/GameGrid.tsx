"use client";

import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ELEMENTS } from "@/data/elements";
import { categoryStyle } from "@/lib/element-colors";
import {
  ACTINIDE_ROW,
  findNeighbor,
  getGridPosition,
  GRID_COLUMNS,
  LANTHANIDE_ROW,
  MAIN_ROWS,
  SERIES_PLACEHOLDERS,
  type ArrowDirection,
  type ElementCell,
} from "@/lib/element-layout";

/** What a cell needs from the grid: its place, and the roving-focus wiring. */
export interface GridCellProps {
  /** "row-column": where the cell is, never which element it holds. */
  "data-pos": string;
  style: CSSProperties;
  tabIndex: 0 | -1;
  onFocus: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

interface GameGridProps {
  /** element-layout rows to draw (1–7, 9, 10). */
  rows: readonly number[];
  label: string;
  renderCell: (cell: ElementCell, props: GridCellProps) => ReactNode;
}

const ARROW_KEYS: Record<string, ArrowDirection> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

/**
 * The periodic table frame shared by the game board and the custom-range picker: the same
 * scaling and look as the 2D table, only the rows asked for, and arrow keys between cells.
 */
export function GameGrid({ rows, label, renderCell }: GameGridProps) {
  const mainRows = rows.filter((row) => row <= MAIN_ROWS);
  const seriesRows: number[] = rows.filter(
    (row) => row === LANTHANIDE_ROW || row === ACTINIDE_ROW,
  );
  // Grid line of each drawn row: line 1 holds the group numbers, a spacer separates the f-block rows.
  const gridRow = (row: number) =>
    row <= MAIN_ROWS
      ? mainRows.indexOf(row) + 2
      : mainRows.length + 3 + seriesRows.indexOf(row);

  const cells = useMemo(
    () =>
      ELEMENTS.map((element): ElementCell => ({
        kind: "element",
        element,
        ...getGridPosition(element),
      })).filter((cell) => rows.includes(cell.row)),
    [rows],
  );

  const [focusNumber, setFocusNumber] = useState(cells[0]?.element.number ?? 1);

  const keyDown = useCallback(
    (cell: ElementCell) => (event: KeyboardEvent<HTMLButtonElement>) => {
      const direction = ARROW_KEYS[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = findNeighbor(cells, cell, direction);
      if (next) {
        setFocusNumber(next.element.number);
        event.currentTarget
          .closest<HTMLElement>(".periodic-grid")
          ?.querySelector<HTMLElement>(`[data-pos="${next.row}-${next.column}"]`)
          ?.focus();
      }
    },
    [cells],
  );

  return (
    <div className="table-scroll" tabIndex={-1}>
      <div className="table-scaler">
        <div
          role="group"
          aria-label={label}
          className="periodic-grid"
          style={{
            gridTemplateColumns: `var(--label-size) repeat(${GRID_COLUMNS}, minmax(0, 1fr))`,
            gridTemplateRows: `auto repeat(${mainRows.length}, auto)${seriesRows.length ? ` var(--series-gap) repeat(${seriesRows.length}, auto)` : ""}`,
          }}
        >
          {Array.from({ length: GRID_COLUMNS }, (_, i) => (
            <span
              key={`group-${i}`}
              aria-hidden
              className="grid-axis-label"
              style={{ gridRow: 1, gridColumn: i + 2 }}
            >
              {i + 1}
            </span>
          ))}
          {mainRows.map((row) => (
            <span
              key={`period-${row}`}
              aria-hidden
              className="grid-axis-label"
              style={{ gridRow: gridRow(row), gridColumn: 1 }}
            >
              {row}
            </span>
          ))}
          {cells.map((cell) =>
            renderCell(cell, {
              "data-pos": `${cell.row}-${cell.column}`,
              style: {
                gridRow: gridRow(cell.row),
                gridColumn: cell.column + 1,
              },
              tabIndex: cell.element.number === focusNumber ? 0 : -1,
              onFocus: () => setFocusNumber(cell.element.number),
              onKeyDown: keyDown(cell),
            }),
          )}
          {SERIES_PLACEHOLDERS.filter(
            (cell) =>
              rows.includes(cell.row) &&
              rows.includes(
                cell.series === "lanthanide" ? LANTHANIDE_ROW : ACTINIDE_ROW,
              ),
          ).map((cell) => (
            <div
              key={cell.label}
              aria-hidden
              className="series-placeholder"
              style={{
                ...categoryStyle(cell.series),
                gridRow: gridRow(cell.row),
                gridColumn: cell.column + 1,
              }}
            >
              <span className="series-placeholder__range">{cell.label}</span>
              <span className="series-placeholder__label">{cell.labelZh}</span>
            </div>
          ))}
          {seriesRows.map((row) => {
            const series = row === LANTHANIDE_ROW ? "lanthanide" : "actinide";
            return (
              <span
                key={series}
                className="series-row-label"
                style={{
                  ...categoryStyle(series),
                  gridRow: gridRow(row),
                  gridColumn: "1 / span 3",
                }}
              >
                {row === LANTHANIDE_ROW ? "鑭系" : "錒系"}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
