import { ACTINIDE_ROW, LANTHANIDE_ROW, MAIN_ROWS } from "@/lib/element-layout";
import { ELEMENT_CATEGORY_IDS, type ChemicalElement, type ElementCategoryId } from "@/types/element";

/**
 * Which elements one round of the game uses (docs/superpowers/specs/2026-12-18-periodic-table-game-design.md).
 * Pure functions: no React, no browser storage.
 */

export type PeriodLimit = 2 | 3 | 4 | 5 | 6 | 7;

export type GameRange =
  | { kind: "period"; upTo: PeriodLimit }
  | { kind: "category"; ids: ElementCategoryId[] }
  | { kind: "custom"; numbers: number[] };

export const PERIOD_LIMITS: readonly PeriodLimit[] = [2, 3, 4, 5, 6, 7];
export const DEFAULT_RANGE: GameRange = { kind: "period", upTo: 2 };
export const MIN_CUSTOM = 5;
export const RANGE_STORAGE_KEY = "periodic-3d:game-range";

const ELEMENT_COUNT = 118;

/** Atomic numbers in the range, ascending. Categories match the legend: any tag counts, not only the primary one. */
export function elementsInRange(range: GameRange, elements: readonly ChemicalElement[]): number[] {
  const keep = (element: ChemicalElement) => {
    switch (range.kind) {
      case "period":
        return element.period <= range.upTo;
      case "category":
        return element.categoryTags.some((tag) => range.ids.includes(tag.id));
      case "custom":
        return range.numbers.includes(element.number);
    }
  };
  return elements
    .filter(keep)
    .map((element) => element.number)
    .sort((a, b) => a - b);
}

/** Why the range cannot start, or null when it can. */
export function rangeProblem(range: GameRange): string | null {
  if (range.kind === "category" && range.ids.length === 0) return "請至少選一個分類";
  if (range.kind === "custom" && range.numbers.length < MIN_CUSTOM) return `請至少選 ${MIN_CUSTOM} 個元素`;
  return null;
}

/** Table rows the board draws (element-layout row numbers). Only a period range leaves rows out. */
export function boardRows(range: GameRange): number[] {
  const upTo = range.kind === "period" ? range.upTo : MAIN_ROWS;
  const rows = Array.from({ length: upTo }, (_, i) => i + 1);
  if (upTo >= 6) rows.push(LANTHANIDE_ROW);
  if (upTo === 7) rows.push(ACTINIDE_ROW);
  return rows;
}

export function serializeRange(range: GameRange): string {
  return JSON.stringify(range);
}

/** The stored range, or null when it is missing, unreadable or not a range a round can start with. */
export function parseRange(raw: string | null): GameRange | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  let range: GameRange | null = null;
  if (data.kind === "period" && PERIOD_LIMITS.includes(data.upTo as PeriodLimit)) {
    range = { kind: "period", upTo: data.upTo as PeriodLimit };
  } else if (
    data.kind === "category" &&
    Array.isArray(data.ids) &&
    new Set(data.ids).size === data.ids.length &&
    data.ids.every((id) => ELEMENT_CATEGORY_IDS.includes(id as ElementCategoryId))
  ) {
    range = { kind: "category", ids: data.ids as ElementCategoryId[] };
  } else if (
    data.kind === "custom" &&
    Array.isArray(data.numbers) &&
    new Set(data.numbers).size === data.numbers.length &&
    data.numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= ELEMENT_COUNT)
  ) {
    range = { kind: "custom", numbers: data.numbers as number[] };
  }
  return range && rangeProblem(range) === null ? range : null;
}
