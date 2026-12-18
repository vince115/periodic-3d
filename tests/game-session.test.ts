import { expect, it } from "vitest";
import { sessionReducer, shuffle, startSession, summarize, type Session } from "@/lib/game/session";

const fixed = () => 0.5;

it("shuffle keeps every item exactly once and leaves the input alone", () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const out = shuffle(input, Math.random);
  expect([...out].sort((a, b) => a - b)).toEqual(input);
  expect(out).not.toBe(input);
});

it("a right card moves to the board; the last one ends the round", () => {
  let s = startSession([1, 2], fixed, 1000);
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 2000 });
  expect(s.placed).toHaveLength(1);
  expect(s.finishedAt).toBeNull();
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 5000 });
  expect(s.deck).toEqual([]);
  expect(s.finishedAt).toBe(5000);
  expect(summarize(s).elapsedMs).toBe(4000);
});

it("a wrong cell keeps the card in hand and counts a mistake", () => {
  let s = startSession([1, 2, 3], fixed, 0);
  const card = s.deck[0];
  const wrong = [1, 2, 3].find((n) => n !== card)!;
  s = sessionReducer(s, { type: "place", cell: wrong, now: 1 });
  s = sessionReducer(s, { type: "place", cell: 118, now: 2 }); // a cell outside the range is wrong too
  expect(s.deck[0]).toBe(card);
  expect(s.mistakes[card]).toBe(2);
  expect(s.lastMiss).toBe(118);
  s = sessionReducer(s, { type: "place", cell: card, now: 3 });
  expect(s.lastMiss).toBeNull();
});

it("a filled cell or a finished round ignores the click", () => {
  let s = startSession([1, 2], fixed, 0);
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 1 });
  expect(sessionReducer(s, { type: "place", cell: s.placed[0], now: 2 })).toBe(s);
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 3 });
  expect(sessionReducer(s, { type: "place", cell: 50, now: 4 })).toBe(s);
  expect(sessionReducer(s, { type: "skip" })).toBe(s);
});

it("skip moves the card to the bottom; with one card left it stays", () => {
  let s = startSession([1, 2, 3], fixed, 0);
  const [first, ...rest] = s.deck;
  s = sessionReducer(s, { type: "skip" });
  expect(s.deck).toEqual([...rest, first]);
  expect(sessionReducer(startSession([7], fixed, 0), { type: "skip" }).deck).toEqual([7]);
  expect(summarize(s).totalMistakes).toBe(0);
});

it("worst lists at most five, most mistakes first", () => {
  const s: Session = {
    ...startSession([1], fixed, 0),
    finishedAt: 10,
    mistakes: { 8: 1, 3: 4, 5: 4, 9: 2, 11: 1, 12: 3, 13: 0 },
  };
  expect(summarize(s).worst).toEqual([
    { number: 3, count: 4 },
    { number: 5, count: 4 },
    { number: 12, count: 3 },
    { number: 9, count: 2 },
    { number: 8, count: 1 },
  ]);
  expect(summarize(s).totalMistakes).toBe(15);
});
