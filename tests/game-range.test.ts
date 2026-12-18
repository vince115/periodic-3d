import { expect, it } from "vitest";
import { ELEMENTS } from "@/data/elements";
import {
  boardRows,
  DEFAULT_RANGE,
  elementsInRange,
  type GameRange,
  parseRange,
  PERIOD_LIMITS,
  rangeProblem,
  serializeRange,
} from "@/lib/game/range";
import type { ElementCategoryId } from "@/types/element";

it("period limits give 10, 18, 36, 54, 86 and 118 elements", () => {
  expect(PERIOD_LIMITS.map((upTo) => elementsInRange({ kind: "period", upTo }, ELEMENTS).length)).toEqual([
    10, 18, 36, 54, 86, 118,
  ]);
});

it("categories count as the legend does", () => {
  const n = (ids: ElementCategoryId[]) => elementsInRange({ kind: "category", ids }, ELEMENTS).length;
  expect(n(["transition-metal"])).toBe(40); // Lu and Lr count too
  expect(n(["post-transition-metal"])).toBe(12); // Po counts too
  expect(n(["halogen"])).toBe(6);
  expect(n(["noble-gas"])).toBe(7);
  expect(n(["lanthanide"])).toBe(15);
});

it("a union of categories has no duplicates and is in atomic-number order", () => {
  const list = elementsInRange({ kind: "category", ids: ["transition-metal", "lanthanide"] }, ELEMENTS);
  expect(new Set(list).size).toBe(list.length);
  expect([...list].sort((a, b) => a - b)).toEqual(list);
});

it("a custom range keeps only elements that exist", () => {
  expect(elementsInRange({ kind: "custom", numbers: [26, 1, 8] }, ELEMENTS)).toEqual([1, 8, 26]);
});

it("explains why a range cannot start", () => {
  expect(rangeProblem({ kind: "category", ids: [] })).toBe("請至少選一個分類");
  expect(rangeProblem({ kind: "custom", numbers: [1, 2, 3, 4] })).toBe("請至少選 5 個元素");
  expect(rangeProblem({ kind: "custom", numbers: [1, 2, 3, 4, 5] })).toBeNull();
  expect(rangeProblem(DEFAULT_RANGE)).toBeNull();
});

it("draws only the rows a period range needs", () => {
  expect(boardRows({ kind: "period", upTo: 3 })).toEqual([1, 2, 3]);
  expect(boardRows({ kind: "period", upTo: 6 })).toEqual([1, 2, 3, 4, 5, 6, 9]);
  expect(boardRows({ kind: "period", upTo: 7 })).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10]);
  expect(boardRows({ kind: "category", ids: ["halogen"] })).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10]);
});

it("reads back what it stored and rejects anything else", () => {
  const ranges: GameRange[] = [
    DEFAULT_RANGE,
    { kind: "category", ids: ["halogen", "noble-gas"] },
    { kind: "custom", numbers: [1, 6, 7, 8, 26] },
  ];
  for (const range of ranges) expect(parseRange(serializeRange(range))).toEqual(range);
  for (const raw of [
    null,
    "",
    "{",
    "[]",
    "null",
    '{"kind":"period","upTo":9}',
    '{"kind":"category","ids":["dragon"]}',
    '{"kind":"category","ids":[]}',
    '{"kind":"custom","numbers":[1,2,3,4]}',
    '{"kind":"custom","numbers":[0,1,2,3,4]}',
    '{"kind":"custom","numbers":[1,1,2,3,4]}',
    '{"kind":"custom","numbers":[1,2,3,4,5.5]}',
  ]) {
    expect(parseRange(raw), String(raw)).toBeNull();
  }
});
